import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api.js';
import { Search, CalendarDays, BookmarkCheck, X, CheckCircle } from 'lucide-react';

interface ScheduleData {
  _id: string;
  title: string;
  scheduledate: string;
  scheduletime: string;
  nop: number;
  doctorId: {
    _id: string;
    name: string;
    tel: string;
  };
  bookedCount: number;
  slotsAvailable: number;
}

export const PatientSchedule: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmSession, setConfirmSession] = useState<ScheduleData | null>(null);
  const [successBooking, setSuccessBooking] = useState<{ apponum: number; title: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Fetch future schedules
  const { data: schedules, isLoading } = useQuery({
    queryKey: ['patientSchedules', searchTerm],
    queryFn: async () => {
      const response = await api.get(`/schedules?todayOrFuture=true&search=${searchTerm}`);
      return response.data.data;
    },
  });

  // Book appointment mutation
  const bookMutation = useMutation({
    mutationFn: async (scheduleId: string) => {
      const response = await api.post('/appointments', { scheduleId });
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['patientSchedules'] });
      queryClient.invalidateQueries({ queryKey: ['patientStats'] });
      setSuccessBooking({
        apponum: data.data.apponum,
        title: confirmSession?.title || 'Session',
      });
      setConfirmSession(null);
    },
    onError: (error: any) => {
      setErrorMsg(error.response?.data?.message || 'Failed to book slot.');
    },
  });

  const handleBookClick = (session: ScheduleData) => {
    setErrorMsg(null);
    setConfirmSession(session);
  };

  const handleConfirm = () => {
    if (confirmSession) {
      bookMutation.mutate(confirmSession._id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900">Scheduled Sessions</h2>
        <p className="text-sm text-gray-500 mt-1">Browse upcoming doctor consulting schedules and book consulting sessions.</p>
      </div>

      {/* Search Header */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center">
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            placeholder="Search sessions by title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-brand transition"
          />
        </div>
      </div>

      {/* Listings grid */}
      {isLoading ? (
        <div className="py-20 text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-t-2 border-brand border-solid mx-auto"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {!schedules || schedules.length === 0 ? (
            <div className="col-span-full py-10 text-center text-gray-400 font-medium">No active sessions scheduled.</div>
          ) : (
            schedules.map((session: ScheduleData) => (
              <div key={session._id} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between hover:shadow-md transition">
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <CalendarDays className="text-brand h-5 w-5" />
                    <h4 className="font-extrabold text-gray-800 text-base">{session.title}</h4>
                  </div>
                  <div className="text-xs text-gray-500 space-y-1">
                    <p><span className="font-bold text-gray-700">Doctor:</span> {session.doctorId?.name}</p>
                    <p><span className="font-bold text-gray-700">Date:</span> {new Date(session.scheduledate).toLocaleDateString()}</p>
                    <p><span className="font-bold text-gray-700">Time:</span> {session.scheduletime}</p>
                  </div>

                  <div className="pt-2">
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="font-semibold text-gray-500">Slots Booked:</span>
                      <span className="font-bold text-gray-800">{session.bookedCount} / {session.nop}</span>
                    </div>
                    {/* Visual Capacity Bar */}
                    <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-brand h-1.5 rounded-full"
                        style={{ width: `${(session.bookedCount / session.nop) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-brand">{session.slotsAvailable} slots left</span>
                  <button
                    onClick={() => handleBookClick(session)}
                    disabled={session.slotsAvailable === 0}
                    className="bg-brand hover:bg-brand-hover text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition disabled:opacity-50"
                  >
                    {session.slotsAvailable === 0 ? 'Fully Booked' : 'Book Session'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setConfirmSession(null)}></div>
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl relative z-10 animate-transitionIn-Y-over text-center">
            <button
              onClick={() => setConfirmSession(null)}
              className="absolute top-4 right-4 p-1.5 hover:bg-gray-100 rounded-full text-gray-400"
            >
              <X size={18} />
            </button>
            <BookmarkCheck className="text-brand h-12 w-12 mx-auto mb-4 animate-bounce" />
            <h3 className="text-lg font-extrabold text-gray-900">Confirm Booking</h3>
            <p className="text-xs text-gray-400 mt-1">Review session details before booking your slot.</p>

            <div className="my-6 p-4 bg-purple-50 rounded-xl text-left text-xs space-y-2">
              <p><span className="font-bold text-gray-700">Session Name:</span> {confirmSession.title}</p>
              <p><span className="font-bold text-gray-700">Doctor:</span> {confirmSession.doctorId?.name}</p>
              <p><span className="font-bold text-gray-700">Scheduled Date:</span> {new Date(confirmSession.scheduledate).toLocaleDateString()}</p>
              <p><span className="font-bold text-gray-700">Consulting Time:</span> {confirmSession.scheduletime}</p>
              <p><span className="font-bold text-gray-700">Estimated Appointment No:</span> {confirmSession.bookedCount + 1}</p>
            </div>

            {errorMsg && (
              <p className="mb-4 text-xs font-bold text-red-600">{errorMsg}</p>
            )}

            <div className="flex space-x-3">
              <button
                onClick={() => setConfirmSession(null)}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                disabled={bookMutation.isPending}
                className="flex-1 py-2.5 bg-brand hover:bg-brand-hover text-white text-xs font-bold rounded-xl shadow-md transition disabled:opacity-50"
              >
                {bookMutation.isPending ? 'Booking...' : 'Confirm Book'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Booking Popup */}
      {successBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSuccessBooking(null)}></div>
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl relative z-10 animate-transitionIn-Y-over text-center">
            <CheckCircle className="text-green-500 h-14 w-14 mx-auto mb-4 animate-pulse" />
            <h3 className="text-xl font-extrabold text-gray-900">Booking Successful!</h3>
            <p className="text-sm text-gray-500 mt-2">
              Your appointment slot has been successfully registered.
            </p>

            <div className="my-6 p-6 bg-green-50 rounded-xl inline-block border border-green-100">
              <span className="text-[10px] text-green-700 font-bold uppercase tracking-wider block">Your Appointment Number</span>
              <span className="text-4xl font-extrabold text-green-700 block mt-1">{successBooking.apponum}</span>
            </div>

            <p className="text-xs text-gray-400">
              Show this appointment receipt during your check-in at the clinic desk.
            </p>

            <button
              onClick={() => setSuccessBooking(null)}
              className="mt-6 w-full py-3 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-xl shadow-md transition"
            >
              OK, Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientSchedule;
