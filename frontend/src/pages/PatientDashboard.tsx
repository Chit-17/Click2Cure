import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api.js';
import { useAuth } from '../store/AuthContext.js';
import { BookmarkCheck, CalendarDays, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';

export const PatientDashboard: React.FC = () => {
  const { user } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ['patientStats'],
    queryFn: async () => {
      const response = await api.get('/dashboard');
      return response.data;
    },
  });

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-t-2 border-brand border-solid mx-auto"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100">
        Failed to load dashboard statistics.
      </div>
    );
  }

  const { stats, myUpcomingAppointments = [] } = data || {};

  return (
    <div className="space-y-8">
      {/* Welcome Title */}
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900">Home Dashboard</h2>
        <p className="text-sm text-gray-500 mt-1">Hello {user?.profile?.name || 'Patient'}! Book sessions, search doctor schedules, and manage medical care.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          { label: 'All Doctors', count: stats?.doctors || 0, icon: <UserRound className="h-6 w-6 text-indigo-600" />, bg: 'bg-indigo-50 border-indigo-100', link: '/patient/doctors' },
          { label: 'My Bookings', count: stats?.bookings || 0, icon: <BookmarkCheck className="h-6 w-6 text-purple-600" />, bg: 'bg-purple-50 border-purple-100', link: '/patient/appointments' },
          { label: 'Active Sessions Today', count: stats?.activeSessions || 0, icon: <CalendarDays className="h-6 w-6 text-pink-600" />, bg: 'bg-pink-50 border-pink-100', link: '/patient/schedule' },
        ].map((card, i) => (
          <Link key={i} to={card.link}>
            <div className={`p-6 rounded-2xl border ${card.bg} flex items-center justify-between shadow-sm hover:shadow-md transition`}>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{card.label}</p>
                <h3 className="text-3xl font-extrabold text-gray-800 mt-2">{card.count}</h3>
              </div>
              <div className="p-3 bg-white rounded-xl shadow-md">{card.icon}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Booking Directory */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-extrabold text-gray-800 text-lg flex items-center space-x-2">
            <BookmarkCheck className="text-brand h-5 w-5" />
            <span>My Upcoming Consultings</span>
          </h3>
          <Link to="/patient/appointments" className="text-xs font-bold text-brand hover:underline">
            View All Bookings
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 font-bold">
                <th className="pb-3 font-semibold">Appointment No</th>
                <th className="pb-3 font-semibold">Doctor Assigned</th>
                <th className="pb-3 font-semibold">Session Name</th>
                <th className="pb-3 font-semibold text-right">Scheduled Date & Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-600">
              {myUpcomingAppointments.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-gray-400 font-medium">You have not booked any appointments yet.</td>
                </tr>
              ) : (
                myUpcomingAppointments.map((appo: any) => (
                  <tr key={appo._id} className="hover:bg-purple-50/20">
                    <td className="py-4 font-bold text-brand">No. {appo.apponum}</td>
                    <td className="py-4 font-semibold text-gray-800">{appo.scheduleId?.doctorId?.name || 'Deleted Doctor'}</td>
                    <td className="py-4 font-medium text-gray-600">{appo.scheduleId?.title || 'Deleted Session'}</td>
                    <td className="py-4 text-right">
                      <span className="block font-semibold">
                        {appo.scheduleId?.scheduledate ? new Date(appo.scheduleId.scheduledate).toLocaleDateString() : 'N/A'}
                      </span>
                      <span className="text-xs text-gray-400">{appo.scheduleId?.scheduletime || 'N/A'}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
