import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api.js';
import { useAuth } from '../store/AuthContext.js';
import { CalendarDays, Users, BookmarkCheck, LayoutDashboard, ArrowRight } from 'lucide-react';

export const ReceptionistDashboard: React.FC = () => {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['receptionistDashboard'],
    queryFn: async () => {
      const response = await api.get('/dashboard');
      return response.data;
    },
  });

  if (isLoading) {
    return <div className="flex h-64 items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-t-2 border-brand border-solid"></div></div>;
  }

  const { stats, upcomingAppointments = [], upcomingSessions = [] } = data || {};

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900">Reception Desk</h2>
        <p className="text-sm text-gray-500 mt-1">Welcome {user?.profile?.name || 'Receptionist'}. Register visits, track appointments, and manage front-desk flow.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          { label: 'Bookings Today', count: stats?.newBookings || 0, icon: <BookmarkCheck className="h-6 w-6 text-indigo-600" />, bg: 'bg-indigo-50 border-indigo-100' },
          { label: 'Patients', count: stats?.patients || 0, icon: <Users className="h-6 w-6 text-green-600" />, bg: 'bg-green-50 border-green-100' },
          { label: 'Sessions', count: stats?.todaySessions || 0, icon: <CalendarDays className="h-6 w-6 text-pink-600" />, bg: 'bg-pink-50 border-pink-100' },
        ].map((card) => (
          <div key={card.label} className={`p-6 rounded-2xl border ${card.bg} flex items-center justify-between shadow-sm`}>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{card.label}</p>
              <h3 className="text-3xl font-extrabold text-gray-800 mt-2">{card.count}</h3>
            </div>
            <div className="p-3 bg-white rounded-xl shadow-md">{card.icon}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-extrabold text-gray-800 text-lg flex items-center space-x-2"><LayoutDashboard className="text-brand h-5 w-5" /><span>Front Desk Shortcuts</span></h3>
          </div>
          <div className="grid grid-cols-1 gap-3">
            {[
              { label: 'Appointments', to: '/admin/appointments' },
              { label: 'Patients', to: '/admin/patients' },
            ].map((item) => (
              <Link key={item.to} to={item.to} className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3 hover:bg-purple-50/30 transition">
                <span className="font-semibold text-gray-800">{item.label}</span>
                <ArrowRight className="h-4 w-4 text-brand" />
              </Link>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <h3 className="font-extrabold text-gray-800 text-lg mb-5 flex items-center space-x-2"><CalendarDays className="text-brand h-5 w-5" /><span>Upcoming Appointments</span></h3>
          <div className="space-y-3">
            {upcomingAppointments.slice(0, 5).map((item: any) => (
              <div key={item._id} className="rounded-xl bg-gray-50 p-4 border border-gray-100">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-gray-800">{item.patientId?.name || 'Patient'}</span>
                  <span className="text-xs font-bold text-brand">#{item.apponum}</span>
                </div>
                <div className="text-xs text-gray-500 mt-1">{item.scheduleId?.title || 'Session'} · {new Date(item.appodate).toLocaleDateString()}</div>
              </div>
            ))}
            {upcomingAppointments.length === 0 && <div className="text-sm text-gray-400">No recent bookings.</div>}
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <h3 className="font-extrabold text-gray-800 text-lg mb-5">Next Sessions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {upcomingSessions.slice(0, 4).map((session: any) => (
            <div key={session._id} className="rounded-xl bg-gray-50 p-4 border border-gray-100">
              <div className="font-semibold text-gray-800">{session.title}</div>
              <div className="text-xs text-gray-500 mt-1">{new Date(session.scheduledate).toLocaleDateString()} · {session.scheduletime}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ReceptionistDashboard;