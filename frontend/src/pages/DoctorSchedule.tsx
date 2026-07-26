import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api.js';
import { useAuth } from '../store/AuthContext.js';
import { CalendarDays } from 'lucide-react';

interface ScheduleData {
  _id: string;
  title: string;
  scheduledate: string;
  scheduletime: string;
  nop: number;
  bookedCount?: number;
  slotsAvailable?: number;
}

export const DoctorSchedule: React.FC = () => {
  const { user } = useAuth();

  const { data: schedules, isLoading } = useQuery({
    queryKey: ['doctorSchedules'],
    queryFn: async () => {
      if (!user?.profile?._id) return [];
      const response = await api.get(`/schedules?doctorId=${user.profile._id}`);
      return response.data.data;
    },
    enabled: !!user?.profile?._id,
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900">My Sessions</h2>
        <p className="text-sm text-gray-500 mt-1">Browse your upcoming clinic hours and booked counts.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="py-20 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-t-2 border-brand border-solid mx-auto"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50/50 text-gray-400 font-bold">
                  <th className="px-6 py-4 font-semibold">Session Title</th>
                  <th className="px-6 py-4 font-semibold">Scheduled Date & Time</th>
                  <th className="px-6 py-4 font-semibold text-center">Capacity / Booked</th>
                  <th className="px-6 py-4 font-semibold text-right">Available Slots</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-600">
                {!schedules || schedules.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-gray-400 font-medium">No sessions scheduled for you.</td>
                  </tr>
                ) : (
                  schedules.map((session: ScheduleData) => (
                    <tr key={session._id} className="hover:bg-purple-50/10">
                      <td className="px-6 py-4 font-bold text-gray-800">
                        <div className="flex items-center space-x-2">
                          <CalendarDays className="text-brand h-4 w-4" />
                          <span>{session.title}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="block font-semibold">
                          {new Date(session.scheduledate).toLocaleDateString()}
                        </span>
                        <span className="text-xs text-gray-400">{session.scheduletime}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="font-bold text-gray-800">{session.bookedCount || 0}</span>
                        <span className="text-gray-400"> / {session.nop} slots</span>
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-brand">
                        {session.slotsAvailable ?? session.nop}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorSchedule;
