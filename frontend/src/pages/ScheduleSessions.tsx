import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api.js';
import { CalendarDays, Plus, Trash, Search, X, ShieldAlert } from 'lucide-react';
import { useForm } from 'react-hook-form';

interface ScheduleData {
  _id: string;
  title: string;
  scheduledate: string;
  scheduletime: string;
  nop: number;
  doctorId: {
    _id: string;
    name: string;
  };
  bookedCount?: number;
  slotsAvailable?: number;
}

export const ScheduleSessions: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Fetch doctors (for the select dropdown)
  const { data: doctors } = useQuery({
    queryKey: ['doctorsDropdown'],
    queryFn: async () => {
      const response = await api.get('/doctors');
      return response.data.data;
    },
  });

  // Fetch schedules
  const { data: schedules, isLoading } = useQuery({
    queryKey: ['schedules', searchTerm],
    queryFn: async () => {
      const response = await api.get(`/schedules?search=${searchTerm}`);
      return response.data.data;
    },
  });

  // Add schedule mutation
  const addMutation = useMutation({
    mutationFn: async (payload: any) => {
      const response = await api.post('/schedules', payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
      setModalOpen(false);
      reset();
    },
    onError: (error: any) => {
      setErrorMessage(error.response?.data?.message || 'Failed to create schedule session.');
    },
  });

  // Delete schedule mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/schedules/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
    },
  });

  // Form hooks
  const { register, handleSubmit, reset } = useForm();

  const handleOpenAdd = () => {
    setErrorMessage(null);
    reset({
      title: '',
      docid: doctors && doctors.length > 0 ? doctors[0]._id : '',
      date: '',
      time: '',
      nop: 50,
    });
    setModalOpen(true);
  };

  const onSubmit = (data: any) => {
    setErrorMessage(null);
    const payload = {
      ...data,
      nop: Number(data.nop),
    };
    addMutation.mutate(payload);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this session? This will cancel all appointments booked by patients for this slot.')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900">Clinic Schedule</h2>
          <p className="text-sm text-gray-500 mt-1">Manage weekly consulting session blocks.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="bg-brand hover:bg-brand-hover text-white px-5 py-3 rounded-xl shadow-lg transition-all flex items-center space-x-2 font-bold text-sm self-start sm:self-auto"
        >
          <Plus size={18} />
          <span>Create Session</span>
        </button>
      </div>

      {/* Search Header */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center">
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            placeholder="Search Sessions by title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-brand transition"
          />
        </div>
      </div>

      {/* Schedules Grid/Table */}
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
                  <th className="px-6 py-4 font-semibold">Doctor Name</th>
                  <th className="px-6 py-4 font-semibold">Scheduled Date & Time</th>
                  <th className="px-6 py-4 font-semibold text-center">Capacity / Booked</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-600">
                {!schedules || schedules.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-gray-400 font-medium">No sessions scheduled.</td>
                  </tr>
                ) : (
                  schedules.map((session: ScheduleData) => (
                    <tr key={session._id} className="hover:bg-purple-50/10">
                      <td className="px-6 py-4 font-bold text-gray-800">{session.title}</td>
                      <td className="px-6 py-4 font-semibold">{session.doctorId?.name || 'Deleted Doctor'}</td>
                      <td className="px-6 py-4">
                        <span className="block font-medium text-gray-700">
                          {new Date(session.scheduledate).toLocaleDateString()}
                        </span>
                        <span className="text-xs text-gray-400">{session.scheduletime}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="font-bold text-brand">{session.bookedCount || 0}</span>
                        <span className="text-gray-400"> / {session.nop} slots</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDelete(session._id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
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

      {/* Add Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setModalOpen(false)}></div>
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative z-10 animate-transitionIn-Y-over">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 hover:bg-gray-100 rounded-full text-gray-400"
            >
              <X size={18} />
            </button>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Create New Session</h3>
            <p className="text-xs text-gray-400 mb-6">Configure timing block for doctor consulting.</p>

            {errorMessage && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-xs flex items-center space-x-2">
                <ShieldAlert size={16} />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Session Title</label>
                <input
                  type="text"
                  required
                  {...register('title')}
                  className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand transition"
                  placeholder="Saturday General Checkup"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Select Doctor</label>
                <select
                  required
                  {...register('docid')}
                  className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand transition"
                >
                  {doctors && doctors.map((doc: any) => (
                    <option key={doc._id} value={doc._id}>
                      {doc.name} ({doc.userId?.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Date</label>
                  <input
                    type="date"
                    required
                    {...register('date')}
                    className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Time</label>
                  <input
                    type="time"
                    required
                    {...register('time')}
                    className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Patient Capacity (Max Slots)</label>
                <input
                  type="number"
                  required
                  {...register('nop')}
                  className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand transition"
                  placeholder="50"
                  min={1}
                />
              </div>

              <div className="pt-4 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addMutation.isPending}
                  className="px-6 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-semibold shadow-md transition disabled:opacity-50"
                >
                  Create Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScheduleSessions;
