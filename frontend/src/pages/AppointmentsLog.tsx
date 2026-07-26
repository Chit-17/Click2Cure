import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api.js';
import { BookmarkCheck, Trash, Search } from 'lucide-react';

interface AppointmentData {
  _id: string;
  apponum: number;
  appodate: string;
  patientId: {
    _id: string;
    name: string;
  };
  scheduleId: {
    _id: string;
    title: string;
    scheduledate: string;
    scheduletime: string;
    doctorId?: {
      name: string;
    };
  };
}

export const AppointmentsLog: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch appointments
  const { data: appointments, isLoading } = useQuery({
    queryKey: ['appointments', searchTerm],
    queryFn: async () => {
      const response = await api.get('/appointments');
      return response.data.data;
    },
  });

  // Delete/Cancel appointment mutation
  const cancelMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/appointments/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });

  const handleCancel = (id: string) => {
    if (window.confirm('Are you sure you want to cancel this appointment booking?')) {
      cancelMutation.mutate(id);
    }
  };

  // Filter clientside by patient name or session title to support search
  const filteredAppointments = appointments
    ? appointments.filter((appo: AppointmentData) => {
        const patientName = appo.patientId?.name?.toLowerCase() || '';
        const sessionTitle = appo.scheduleId?.title?.toLowerCase() || '';
        const search = searchTerm.toLowerCase();
        return patientName.includes(search) || sessionTitle.includes(search);
      })
    : [];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900">Appointments Book</h2>
        <p className="text-sm text-gray-500 mt-1">Review active appointment tickets across clinic sessions.</p>
      </div>

      {/* Search Header */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center">
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            placeholder="Search booking by patient name or session..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-brand transition"
          />
        </div>
      </div>

      {/* Listing Table */}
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
                  <th className="px-6 py-4 font-semibold">Appointment No</th>
                  <th className="px-6 py-4 font-semibold">Patient Name</th>
                  <th className="px-6 py-4 font-semibold">Doctor Assigned</th>
                  <th className="px-6 py-4 font-semibold">Session Name</th>
                  <th className="px-6 py-4 font-semibold">Scheduled Date & Time</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-600">
                {filteredAppointments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-gray-400 font-medium">No booking records found.</td>
                  </tr>
                ) : (
                  filteredAppointments.map((appo: AppointmentData) => (
                    <tr key={appo._id} className="hover:bg-purple-50/10">
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <BookmarkCheck className="text-brand h-4 w-4" />
                          <span className="font-bold text-gray-800">No. {appo.apponum}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-800">{appo.patientId?.name || 'Deleted Patient'}</td>
                      <td className="px-6 py-4">{appo.scheduleId?.doctorId?.name || 'Deleted Doctor'}</td>
                      <td className="px-6 py-4">{appo.scheduleId?.title || 'Deleted Session'}</td>
                      <td className="px-6 py-4">
                        <span className="block font-medium text-gray-700">
                          {appo.scheduleId?.scheduledate ? new Date(appo.scheduleId.scheduledate).toLocaleDateString() : 'N/A'}
                        </span>
                        <span className="text-xs text-gray-400">{appo.scheduleId?.scheduletime || 'N/A'}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleCancel(appo._id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Cancel Appointment"
                        >
                          <Trash size={18} />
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

export default AppointmentsLog;
