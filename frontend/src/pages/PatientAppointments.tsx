import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api.js';
import { BookmarkCheck, Trash2, Calendar } from 'lucide-react';

interface AppointmentData {
  _id: string;
  apponum: number;
  appodate: string;
  scheduleId: {
    _id: string;
    title: string;
    scheduledate: string;
    scheduletime: string;
    doctorId?: {
      name: string;
      tel: string;
    };
  };
}

export const PatientAppointments: React.FC = () => {
  const queryClient = useQueryClient();

  const { data: appointments, isLoading } = useQuery({
    queryKey: ['patientAppointments'],
    queryFn: async () => {
      const response = await api.get('/appointments');
      return response.data.data;
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/appointments/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patientAppointments'] });
      queryClient.invalidateQueries({ queryKey: ['patientStats'] });
    },
  });

  const handleCancel = (id: string) => {
    if (window.confirm('Are you sure you want to cancel this appointment session? This will release the slot capacity.')) {
      cancelMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900">My Bookings</h2>
        <p className="text-sm text-gray-500 mt-1">Review active appointment receipts and session cancellations.</p>
      </div>

      {/* Listing Grid */}
      {isLoading ? (
        <div className="py-20 text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-t-2 border-brand border-solid mx-auto"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {!appointments || appointments.length === 0 ? (
            <div className="col-span-full py-10 text-center text-gray-400 font-medium">You have not booked any appointments yet.</div>
          ) : (
            appointments.map((appo: AppointmentData) => (
              <div key={appo._id} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between hover:shadow-md transition">
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-2">
                      <BookmarkCheck className="text-brand h-5 w-5" />
                      <h4 className="font-extrabold text-gray-800 text-base">{appo.scheduleId?.title || 'Deleted Session'}</h4>
                    </div>
                    <div className="bg-brand/10 text-brand px-3 py-1.5 rounded-xl text-center">
                      <span className="text-[9px] uppercase tracking-wider font-bold block text-gray-400">Appo No</span>
                      <span className="text-xl font-extrabold block">{appo.apponum}</span>
                    </div>
                  </div>

                  <div className="text-xs text-gray-500 space-y-1 pt-2">
                    <p><span className="font-bold text-gray-700">Doctor Assigned:</span> {appo.scheduleId?.doctorId?.name || 'Deleted Doctor'}</p>
                    <p><span className="font-bold text-gray-700">Scheduled Date:</span> {appo.scheduleId?.scheduledate ? new Date(appo.scheduleId.scheduledate).toLocaleDateString() : 'N/A'}</p>
                    <p><span className="font-bold text-gray-700">Session Time:</span> {appo.scheduleId?.scheduletime || 'N/A'}</p>
                    <p><span className="font-bold text-gray-700">Booked On:</span> {new Date(appo.appodate).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-[10px] text-gray-400 font-bold uppercase flex items-center space-x-1">
                    <Calendar size={12} />
                    <span>Receipt Validated</span>
                  </span>
                  <button
                    onClick={() => handleCancel(appo._id)}
                    className="border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold px-4 py-2 rounded-xl transition flex items-center space-x-1"
                  >
                    <Trash2 size={14} />
                    <span>Cancel Ticket</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default PatientAppointments;
