import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api.js';
import { Users, UserRound, CalendarDays, BookmarkCheck, LayoutDashboard } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['adminStats'],
    queryFn: async () => {
      const response = await api.get('/dashboard');
      return response.data;
    },
  });

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-t-2 border-brand border-solid"></div>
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

  const { stats, upcomingAppointments = [], upcomingSessions = [] } = data || {};

  return (
    <div className="space-y-8">
      {/* Welcome Title */}
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900">Welcome Administrator!</h2>
        <p className="text-sm text-gray-500 mt-1">Monitor the clinic operations, track patient bookings and doctor schedules.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Doctors', count: stats?.doctors || 0, icon: <UserRound className="h-6 w-6 text-indigo-600" />, bg: 'bg-indigo-50 border-indigo-100' },
          { label: 'Patients', count: stats?.patients || 0, icon: <Users className="h-6 w-6 text-green-600" />, bg: 'bg-green-50 border-green-100' },
          { label: 'New Bookings', count: stats?.newBookings || 0, icon: <BookmarkCheck className="h-6 w-6 text-purple-600" />, bg: 'bg-purple-50 border-purple-100' },
          { label: 'Today\'s Sessions', count: stats?.todaySessions || 0, icon: <CalendarDays className="h-6 w-6 text-pink-600" />, bg: 'bg-pink-50 border-pink-100' },
        ].map((card, i) => (
          <div key={i} className={`p-6 rounded-2xl border ${card.bg} flex items-center justify-between shadow-sm`}>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{card.label}</p>
              <h3 className="text-3xl font-extrabold text-gray-800 mt-2">{card.count}</h3>
            </div>
            <div className="p-3 bg-white rounded-xl shadow-md">{card.icon}</div>
          </div>
        ))}
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upcoming Sessions */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-extrabold text-gray-800 text-lg flex items-center space-x-2">
              <CalendarDays className="text-brand h-5 w-5" />
              <span>Upcoming Sessions (Next 7 Days)</span>
            </h3>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 font-bold">
                  <th className="pb-3 font-semibold">Session Title</th>
                  <th className="pb-3 font-semibold">Doctor</th>
                  <th className="pb-3 font-semibold">Date & Time</th>
                  <th className="pb-3 font-semibold text-right">Max Slots</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-600">
                {upcomingSessions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-gray-400 font-medium">No sessions scheduled for this week.</td>
                  </tr>
                ) : (
                  upcomingSessions.map((session: any) => (
                    <tr key={session._id} className="hover:bg-purple-50/20">
                      <td className="py-4 font-semibold text-gray-800">{session.title}</td>
                      <td className="py-4">{session.doctorId?.name || 'Deleted Doctor'}</td>
                      <td className="py-4">
                        <span className="block font-medium">{new Date(session.scheduledate).toLocaleDateString()}</span>
                        <span className="text-xs text-gray-400">{session.scheduletime}</span>
                      </td>
                      <td className="py-4 text-right font-bold text-brand">{session.nop}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Upcoming Appointments */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-extrabold text-gray-800 text-lg flex items-center space-x-2">
              <BookmarkCheck className="text-brand h-5 w-5" />
              <span>Upcoming Appointments</span>
            </h3>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 font-bold">
                  <th className="pb-3 font-semibold">Appo. No</th>
                  <th className="pb-3 font-semibold">Patient</th>
                  <th className="pb-3 font-semibold">Session Name</th>
                  <th className="pb-3 font-semibold text-right">Book Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-600">
                {upcomingAppointments.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-gray-400 font-medium">No bookings recorded.</td>
                  </tr>
                ) : (
                  upcomingAppointments.map((appo: any) => (
                    <tr key={appo._id} className="hover:bg-purple-50/20">
                      <td className="py-4 font-bold text-brand">{appo.apponum}</td>
                      <td className="py-4 font-semibold text-gray-800">{appo.patientId?.name || 'Deleted Patient'}</td>
                      <td className="py-4">{appo.scheduleId?.title || 'Deleted Session'}</td>
                      <td className="py-4 text-right text-xs text-gray-400">
                        {new Date(appo.appodate).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
