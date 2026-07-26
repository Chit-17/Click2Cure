import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../store/AuthContext.js';
import {
  LayoutDashboard,
  UserRound,
  CalendarDays,
  BookmarkCheck,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  HeartPulse,
  Pill,
  Beaker,
  Hotel,
  FileText,
  ClipboardList,
  ShoppingCart,
} from 'lucide-react';

interface SidebarItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const role = user.role;

  // Define sidebar menu items based on role
  const menuItems: Record<
    'superadmin' | 'admin' | 'doctor' | 'nurse' | 'receptionist' | 'pharmacist' | 'labtech' | 'patient',
    SidebarItem[]
  > = {
    superadmin: [
      { label: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={20} /> },
      { label: 'Doctors', path: '/admin/doctors', icon: <UserRound size={20} /> },
      { label: 'Schedule', path: '/admin/schedule', icon: <CalendarDays size={20} /> },
      { label: 'Appointment', path: '/admin/appointments', icon: <BookmarkCheck size={20} /> },
      { label: 'Patients', path: '/admin/patients', icon: <Users size={20} /> },
      { label: 'Staff Management', path: '/admin/staff', icon: <Users size={20} /> },
      { label: 'Departments', path: '/admin/departments', icon: <Hotel size={20} /> },
      { label: 'Workforce Roster', path: '/admin/workforce', icon: <Users size={20} /> },
      { label: 'Audit Logs', path: '/admin/audit-logs', icon: <ClipboardList size={20} /> },
    ],
    admin: [
      { label: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={20} /> },
      { label: 'Doctors', path: '/admin/doctors', icon: <UserRound size={20} /> },
      { label: 'Schedule', path: '/admin/schedule', icon: <CalendarDays size={20} /> },
      { label: 'Appointment', path: '/admin/appointments', icon: <BookmarkCheck size={20} /> },
      { label: 'Patients', path: '/admin/patients', icon: <Users size={20} /> },
      { label: 'Staff Management', path: '/admin/staff', icon: <Users size={20} /> },
      { label: 'Workforce Roster', path: '/admin/workforce', icon: <Users size={20} /> },
    ],
    doctor: [
      { label: 'Dashboard', path: '/doctor', icon: <LayoutDashboard size={20} /> },
      { label: 'My Appointments', path: '/doctor/appointments', icon: <BookmarkCheck size={20} /> },
      { label: 'My Sessions', path: '/doctor/schedule', icon: <CalendarDays size={20} /> },
      { label: 'My Patients', path: '/doctor/patients', icon: <Users size={20} /> },
      { label: 'Lab Requests', path: '/doctor/lab', icon: <Beaker size={20} /> },
      { label: 'EMR History', path: '/doctor/emr', icon: <FileText size={20} /> },
      { label: 'Employee Portal', path: '/employee/portal', icon: <CalendarDays size={20} /> },
      { label: 'Settings', path: '/doctor/settings', icon: <Settings size={20} /> },
    ],
    nurse: [
      { label: 'Dashboard', path: '/nurse', icon: <LayoutDashboard size={20} /> },
      { label: 'IPD Ward & Bed', path: '/nurse/wards', icon: <Hotel size={20} /> },
      { label: 'Employee Portal', path: '/employee/portal', icon: <CalendarDays size={20} /> },
    ],
    receptionist: [
      { label: 'Dashboard', path: '/receptionist', icon: <LayoutDashboard size={20} /> },
      { label: 'Appointments', path: '/admin/appointments', icon: <BookmarkCheck size={20} /> },
      { label: 'Patients', path: '/admin/patients', icon: <Users size={20} /> },
      { label: 'Employee Portal', path: '/employee/portal', icon: <CalendarDays size={20} /> },
    ],
    pharmacist: [
      { label: 'Dashboard', path: '/pharmacist', icon: <LayoutDashboard size={20} /> },
      { label: 'Medicine Inventory', path: '/pharmacist/inventory', icon: <Pill size={20} /> },
      { label: 'Billing Checkout', path: '/pharmacist/billing', icon: <ShoppingCart size={20} /> },
      { label: 'Employee Portal', path: '/employee/portal', icon: <CalendarDays size={20} /> },
    ],
    labtech: [
      { label: 'Dashboard', path: '/labtech', icon: <LayoutDashboard size={20} /> },
      { label: 'Lab Requests', path: '/labtech/requests', icon: <Beaker size={20} /> },
      { label: 'Employee Portal', path: '/employee/portal', icon: <CalendarDays size={20} /> },
    ],
    patient: [
      { label: 'Home', path: '/patient', icon: <LayoutDashboard size={20} /> },
      { label: 'All Doctors', path: '/patient/doctors', icon: <UserRound size={20} /> },
      { label: 'Scheduled Sessions', path: '/patient/schedule', icon: <CalendarDays size={20} /> },
      { label: 'My Bookings', path: '/patient/appointments', icon: <BookmarkCheck size={20} /> },
      { label: 'Lab Reports', path: '/patient/lab-reports', icon: <Beaker size={20} /> },
      { label: 'EMR Records', path: '/patient/emr', icon: <FileText size={20} /> },
      { label: 'Settings', path: '/patient/settings', icon: <Settings size={20} /> },
    ],
  };

  const activeItems: SidebarItem[] = (menuItems as any)[role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const todayStr = new Date().toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).split('/').reverse().join('-'); // format YYYY-MM-DD to match php date

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-50">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col bg-white border-r border-gray-200 shadow-sm shrink-0">
        <div className="flex flex-col h-full">
          {/* Brand/Logo */}
          <div className="p-6 border-b border-gray-100 flex items-center space-x-2">
            <HeartPulse className="text-brand h-8 w-8 animate-pulse" />
            <span className="text-2xl font-bold text-brand">
              Click2Cure
            </span>
          </div>

          {/* User profile section */}
          <div className="p-6 bg-purple-50/50 border-b border-gray-100 flex items-center space-x-3">
            <div className="h-10 w-10 rounded-full bg-brand/20 flex items-center justify-center text-brand font-bold">
              {user.profile?.name ? user.profile.name[0].toUpperCase() : 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-gray-800 truncate">
                {user.profile?.name || 'Administrator'}
              </p>
              <p className="text-xs text-gray-500 truncate capitalize font-medium">
                {role === 'admin' ? 'Administrator' : role} ({user.email})
              </p>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {activeItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-brand text-white shadow-md'
                      : 'text-gray-600 hover:bg-purple-50/50 hover:text-brand'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Logout Section */}
          <div className="p-4 border-t border-gray-100">
            <button
              onClick={handleLogout}
              className="flex items-center space-x-3 w-full px-4 py-4 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-all duration-200"
            >
              <LogOut size={20} />
              <span>Log out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
            onClick={() => setMobileOpen(false)}
          ></div>

          {/* Drawer Content */}
          <div className="relative flex w-full max-w-xs flex-col bg-white pt-5 pb-4 shadow-xl">
            <div className="absolute top-0 right-0 -mr-12 pt-2">
              <button
                type="button"
                className="ml-1 flex h-10 w-10 items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                onClick={() => setMobileOpen(false)}
              >
                <X className="h-6 w-6 text-white" />
              </button>
            </div>

            <div className="px-4 flex items-center space-x-2 border-b border-gray-100 pb-4">
              <HeartPulse className="text-brand h-8 w-8" />
              <span className="text-xl font-bold text-brand">
                Click2Cure
              </span>
            </div>

            <div className="flex-1 overflow-y-auto px-2 py-4 space-y-1">
              {activeItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-brand text-white'
                        : 'text-gray-600 hover:bg-purple-50 hover:text-brand'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="p-4 border-t border-gray-100">
              <button
                onClick={handleLogout}
                className="flex items-center space-x-3 w-full px-4 py-4 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut size={20} />
                <span>Log out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main View Area */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Top Header */}
        <header className="flex items-center justify-between h-16 px-6 bg-white border-b border-gray-200 shadow-sm shrink-0">
          <div className="flex items-center">
            <button
              onClick={() => setMobileOpen(true)}
              className="p-2 text-gray-500 rounded-md md:hidden hover:bg-gray-100 focus:outline-none"
            >
              <Menu className="h-6 w-6" />
            </button>
            <h1 className="text-lg font-semibold text-gray-800 ml-2 md:ml-0 capitalize">
              {location.pathname.split('/').filter(Boolean).pop() || 'Dashboard'} Panel
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs text-gray-500 font-medium">Today's Date</p>
              <p className="text-sm font-bold text-gray-800">{todayStr}</p>
            </div>
            <div className="h-8 w-px bg-gray-200 hidden sm:block"></div>
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-full bg-brand text-white flex items-center justify-center font-bold text-xs uppercase">
                {user.email[0]}
              </div>
              <span className="text-xs bg-brand/10 text-brand px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                {role}
              </span>
            </div>
          </div>
        </header>

        {/* Content Box */}
        <main className="flex-1 overflow-y-auto p-6 bg-gray-50 animate-transitionIn-Y-bottom">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
