import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api.js';
import { useAuth } from '../store/AuthContext.js';
import { BookmarkCheck, CalendarDays, Users } from 'lucide-react';

export const DoctorDashboard: React.FC = () => {
  const { user } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ['doctorStats'],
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

  const { stats, upcomingAppointments = [], upcomingSessions = [] } = data || {};

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900">Welcome Doctor!</h2>
        <p className="text-sm text-gray-500 mt-1">Hello Dr. {user?.profile?.name || 'Practitioner'}. Monitor your sessions and examine bookings.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          { label: 'My Bookings', count: stats?.appointments || 0, icon: <BookmarkCheck className="h-6 w-6 text-indigo-600" />, bg: 'bg-indigo-50 border-indigo-100' },
          { label: 'My Sessions Today', count: stats?.todaySessions || 0, icon: <CalendarDays className="h-6 w-6 text-pink-600" />, bg: 'bg-pink-50 border-pink-100' },
          { label: 'Patients Seen', count: stats?.patients || 0, icon: <Users className="h-6 w-6 text-green-600" />, bg: 'bg-green-50 border-green-100' },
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

      {/* Grid Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Doctor's Upcoming Sessions */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-extrabold text-gray-800 text-lg flex items-center space-x-2">
              <CalendarDays className="text-brand h-5 w-5" />
              <span>My Upcoming Sessions</span>
            </h3>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 font-bold">
                  <th className="pb-3 font-semibold">Session Title</th>
                  <th className="pb-3 font-semibold">Date & Time</th>
                  <th className="pb-3 font-semibold text-right">Max Slots</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-600">
                {upcomingSessions.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-gray-400 font-medium">No sessions scheduled for this week.</td>
                  </tr>
                ) : (
                  upcomingSessions.map((session: any) => (
                    <tr key={session._id} className="hover:bg-purple-50/20">
                      <td className="py-4 font-semibold text-gray-800">{session.title}</td>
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

        {/* Doctor's Upcoming Appointments */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-extrabold text-gray-800 text-lg flex items-center space-x-2">
              <BookmarkCheck className="text-brand h-5 w-5" />
              <span>Appointments Log</span>
            </h3>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 font-bold">
                  <th className="pb-3 font-semibold">Appo No.</th>
                  <th className="pb-3 font-semibold">Patient Name</th>
                  <th className="pb-3 font-semibold">Session Name</th>
                  <th className="pb-3 font-semibold text-right">Date Booked</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-600">
                {upcomingAppointments.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-gray-400 font-medium">No bookings logged.</td>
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

export default DoctorDashboard;
