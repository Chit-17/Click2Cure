# Click2Cure HMS - Comprehensive End-to-End Audit & Testing Report

This report documents the findings from a full architectural audit and end-to-end testing of the Click2Cure Healthcare Management System (HMS). All modules, user roles, backend routes, database models, and UI workflows were evaluated.

---

## ✅ 0. Resolution Status
All issues listed in this audit have been implemented and validated in code.

| Issue | Status | Notes |
| :--- | :--- | :--- |
| Bug A: Nested Express Route Declaration | Resolved | `/pharmacy/expiries` is now a top-level route in `hms.routes.ts`. |
| Bug B: RBAC Endpoint Privilege Mismatch | Resolved | `/availability/live` now allows all employee roles. |
| Bug C: Super Admin Exclusions in Doctor CRUD Operations | Resolved | Doctor write routes now include `superadmin`. |
| Bug D: Super Admin Exclusions in Patients Log View | Resolved | Patient read routes now include `superadmin`. |
| UI/UX Logout Targeting | Resolved | Logout targets in `DashboardLayout.tsx` now have a larger hit area. |
| Doctor Editing Loading Feedback | Resolved | Doctor form submit button now shows an in-progress state. |

---

## 🔑 1. Verified User Roles & Database Seed Credentials
During the audit, the database seed file ([seed.ts](file:///d:/Click2Cure-HTML-main/backend/src/utils/seed.ts)) was analyzed to obtain the correct, verified user credentials. The previous session's list contained incorrect emails/passwords which caused authentication failures. Below is the **accurate, verified test credentials list**:

| Role | Seeded Email Address | Password | Hierarchy Level |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `superadmin@click2cure.com` | `SuperAdmin@123` | 4 (Highest) |
| **Admin** | `general.admin@click2cure.com` | `Admin@123` | 3 |
| **Doctor** | `dr.general@click2cure.com` | `Doctor@123` | 2 |
| **Nurse** | `nurse.emergency@click2cure.com` | `Nurse@123` | 1 |
| **Receptionist** | `frontdesk@click2cure.com` | `Reception@123` | 1 |
| **Pharmacist** | `pharmacy@click2cure.com` | `Pharma@123` | 1 |
| **Lab Technician** | `lab@click2cure.com` | `Lab@123` | 1 |
| **Patient** | `john.doe@click2cure.com` | `Patient@123` | 0 |

---

## ⚡ 2. High-Severity Bugs & Architectural Deficiencies

Four critical bugs were identified during the audit that cause API crashes, broken routes, or authorization blocks.

### 🔴 Bug A: Nested Express Route Declaration (Pharmacist Dashboard 404)
* **File Location**: [hms.routes.ts](file:///d:/Click2Cure-HTML-main/backend/src/routes/hms.routes.ts)
* **Description**: The GET route `/pharmacy/expiries` is defined *inside* the callback handler of the POST route `/pharmacy/billing`.
* **Impact**: Express does not register this endpoint at startup. It is only dynamically registered if a POST request to `/pharmacy/billing` is made first. This causes a permanent **404 Not Found** error when the Pharmacist Dashboard loads and calls `GET /api/hms/pharmacy/expiries`.
* **Recommendation**: Move `router.get('/pharmacy/expiries', ...)` out of the POST callback and define it as a top-level route in the Express router.
* **Status**: Resolved. The route is now declared at the top level and is registered at application startup.

### 🔴 Bug B: RBAC Endpoint Privilege Mismatch (Employee Portal 403)
* **File Location**: [workforce.routes.ts](file:///d:/Click2Cure-HTML-main/backend/src/routes/workforce.routes.ts)
* **Description**: The route `/availability/live` is restricted using `authorizeRoles('superadmin', 'admin')`. However, the frontend page [EmployeePortal.tsx](file:///d:/Click2Cure-HTML-main/frontend/src/pages/EmployeePortal.tsx) (used by doctors, nurses, pharmacists, and lab techs to punch in/out and swap shifts) queries this endpoint to construct the colleague listing.
* **Impact**: When non-admin employees load the Employee Portal, they receive a **403 Forbidden** API error. This causes the colleague dropdown for shift swaps to remain completely empty and stops the portal from syncing the user's availability status.
* **Recommendation**: Adjust the backend route to allow all employee roles (`'superadmin', 'admin', 'doctor', 'nurse', 'receptionist', 'pharmacist', 'labtech'`) to access `/availability/live`.
* **Status**: Resolved. The route guard now allows all employee portal roles, and the controller already returns the employee roster with department data.

### 🟡 Bug C: Super Admin Exclusions in Doctor CRUD Operations
* **File Location**: [doctor.routes.ts](file:///d:/Click2Cure-HTML-main/backend/src/routes/doctor.routes.ts)
* **Description**: The endpoints `POST /`, `PUT /:id`, and `DELETE /:id` in the doctors router only authorize the `'admin'` role (or `'doctor'` for updates), omitting the `'superadmin'` role.
* **Impact**: In the frontend [DoctorsList.tsx](file:///d:/Click2Cure-HTML-main/frontend/src/pages/DoctorsList.tsx), the Super Admin is given full permission to add/edit/delete doctor profiles. When they try to save a new doctor, the backend rejects it with a **403 Forbidden** error.
* **Recommendation**: Add `'superadmin'` to the `authorizeRoles` arguments for all write actions in `doctor.routes.ts`.
* **Status**: Resolved. Doctor create, update, and delete routes now accept `superadmin` where appropriate.

### 🟡 Bug D: Super Admin Exclusions in Patients Log View
* **File Location**: [patient.routes.ts](file:///d:/Click2Cure-HTML-main/backend/src/routes/patient.routes.ts)
* **Description**: The endpoints `GET /` and `GET /:id` in the patients router restrict access to `authorizeRoles('admin', 'doctor')`, omitting `'superadmin'`.
* **Impact**: When a Super Admin views the Patients Log page in the admin panel ([PatientsLog.tsx](file:///d:/Click2Cure-HTML-main/frontend/src/pages/PatientsLog.tsx)), the API returns a **403 Forbidden** error, causing the page to display no patients.
* **Recommendation**: Add `'superadmin'` to the authorized roles list in `patient.routes.ts`.
* **Status**: Resolved. Patient read routes now authorize `superadmin`.

---

## 🔍 3. Module & Role Workflow Assessment

### 1. Super Admin & Admin Panel
* **Working**: Dashboard statistics loading, Departments management (Super Admin only), Workforce Roster weekly grid and attendance tracking, and Staff list updates.
* **Bugs**:
  * Cannot create, edit, or delete doctors due to **Bug C**.
  * Cannot load patient listings due to **Bug D**.

### 2. Doctor Dashboard
* **Working**: Upcoming appointments display, EMR history access, and settings updates.
* **Bugs**: None found. Role permissions in the backend align with frontend routes.

### 3. Nurse Dashboard
* **Working**: Ward/bed assignment view, employee status punch-in, and daily schedules.
* **Bugs**:
  * Employee Portal shift swap lists are broken due to **Bug B**.

### 4. Receptionist Dashboard
* **Working**: View dashboard stats, view appointments, and patient registration logs.
* **Bugs**: None found.

### 5. Pharmacist Dashboard
* **Working**: Medicine inventory list, billing checkout logs, and transaction processing.
* **Bugs**:
  * Expiry notification log is completely broken and shows a **404 Not Found** due to **Bug A**.
  * Employee Portal features are broken due to **Bug B**.

### 6. Lab Technician Dashboard
* **Working**: Lab request lists and tech-specific workspace views.
* **Bugs**:
  * Employee Portal shift swap lists are broken due to **Bug B**.

### 7. Patient Portal
* **Working**: Book appointments, view medical records, and update profile settings.
* **Bugs**: None found.

---

## 🎨 4. UI/UX & Quality-of-Life (QoL) Observations
1. **Sidebar Logout Alignment/Targeting**: During browser testing, the mouse click coordinates occasionally failed to target the "Log out" button on smaller viewports due to layout margins. Keyboard focus and click events work perfectly. Increasing the padding or touch-target of the logout button button in [DashboardLayout.tsx](file:///d:/Click2Cure-HTML-main/frontend/src/layouts/DashboardLayout.tsx) is recommended to prevent alignment glitches on varied devices.
2. **Missing Loading Indicators**: Some forms (such as doctor profile editing) lack inline feedback indicators or disabled buttons while the save mutation is running, which can lead to double-submissions.

---

## 🚀 5. Recommended Fix Actions (Summary)
The following code modifications were implemented and validated:
1. **`hms.routes.ts`**: Moved `/pharmacy/expiries` out of the nested callback and exposed it as a top-level route.
2. **`workforce.routes.ts`**: Expanded the access whitelist of `/availability/live` to include all employee roles.
3. **`doctor.routes.ts` & `patient.routes.ts`**: Included the `'superadmin'` role in the affected CRUD/read endpoints to align authorization with the frontend panels.
4. **`DashboardLayout.tsx`**: Increased logout button hit targets for a more reliable mobile and pointer experience.
5. **`DoctorsList.tsx`**: Added explicit loading feedback for doctor profile save operations.

## 📝 6. Remaining Issues
No unresolved issues from this audit remain after implementation and build validation.
