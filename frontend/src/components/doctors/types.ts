export type DoctorStatus = 'available' | 'busy' | 'on_leave';

export interface DoctorDirectoryItem {
  _id: string;
  name: string;
  nic: string;
  tel: string;
  specialty: number;
  qualification?: string;
  licenseNumber?: string | null;
  experienceYears?: number;
  consultationFee?: number;
  averageRating?: number;
  status?: DoctorStatus;
  totalPatients?: number;
  appointmentsToday?: number;
  completedConsultations?: number;
  userId?: {
    email: string;
    role?: string;
  };
  departmentId?: {
    _id?: string;
    name?: string;
    description?: string;
    status?: string;
  } | null;
}

export interface DepartmentOption {
  _id?: string;
  name: string;
}

export interface SpecialtyOption {
  id: number;
  sname: string;
}
