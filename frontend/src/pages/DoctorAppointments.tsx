import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api.js';
import { BookmarkCheck, Trash2 } from 'lucide-react';

interface AppointmentData {
  _id: string;
  apponum: number;
  appodate: string;
  patientId: {
    _id: string;
    name: string;
    nic: string;
    tel: string;
  };
  scheduleId: {
    _id: string;
    title: string;
    scheduledate: string;
    scheduletime: string;
  };
}

export const DoctorAppointments: React.FC = () => {
  const queryClient = useQueryClient();

  const { data: appointments, isLoading } = useQuery({
    queryKey: ['doctorAppointments'],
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
      queryClient.invalidateQueries({ queryKey: ['doctorAppointments'] });
    },
  });

  const handleCancel = (id: string) => {
    if (window.confirm('Are you sure you want to cancel this patient booking?')) {
      cancelMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900">My Appointments</h2>
        <p className="text-sm text-gray-500 mt-1">Review patient bookings for your consulting sessions.</p>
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
                  <th className="px-6 py-4 font-semibold">Appo No.</th>
                  <th className="px-6 py-4 font-semibold">Patient Name</th>
                  <th className="px-6 py-4 font-semibold">Patient NIC & Mobile</th>
                  <th className="px-6 py-4 font-semibold">Session Title</th>
                  <th className="px-6 py-4 font-semibold">Scheduled Date & Time</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-600">
                {!appointments || appointments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-gray-400 font-medium">No bookings logged for you yet.</td>
                  </tr>
                ) : (
                  appointments.map((appo: AppointmentData) => (
                    <tr key={appo._id} className="hover:bg-purple-50/10">
                      <td className="px-6 py-4 font-bold text-brand">No. {appo.apponum}</td>
                      <td className="px-6 py-4 font-semibold text-gray-800">{appo.patientId?.name || 'Deleted Patient'}</td>
                      <td className="px-6 py-4">
                        <span className="block text-gray-700">NIC: {appo.patientId?.nic}</span>
                        <span className="text-xs text-gray-400">Tel: {appo.patientId?.tel}</span>
                      </td>
                      <td className="px-6 py-4">{appo.scheduleId?.title}</td>
                      <td className="px-6 py-4">
                        <span className="block font-semibold">
                          {appo.scheduleId?.scheduledate ? new Date(appo.scheduleId.scheduledate).toLocaleDateString() : 'N/A'}
                        </span>
                        <span className="text-xs text-gray-400">{appo.scheduleId?.scheduletime}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleCancel(appo._id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Cancel Booking"
                        >
                          <Trash2 size={18} />
                        </button>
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

export default DoctorAppointments;
