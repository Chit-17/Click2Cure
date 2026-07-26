import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api.js';
import { Building, Sparkles, Plus, Trash2 } from 'lucide-react';

interface DeptData {
  _id: string;
  name: string;
  description: string;
  hod?: {
    email: string;
  };
}

export const AdminDepartments: React.FC = () => {
  const queryClient = useQueryClient();
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    hod: '',
  });

  const { data: staffList } = useQuery({
    queryKey: ['staffList'],
    queryFn: async () => {
      const res = await api.get('/hms/staff');
      return res.data.data;
    },
  });

  const { data: departments, isLoading } = useQuery({
    queryKey: ['departments'],
    queryFn: async () => {
      const res = await api.get('/hms/departments');
      return res.data.data;
    },
  });

  const addMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      await api.post('/hms/departments', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      setShowAddForm(false);
      setFormData({ name: '', description: '', hod: '' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/hms/departments/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addMutation.mutate(formData);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to remove this department?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 flex items-center space-x-2">
            <Building className="text-brand h-7 w-7" />
            <span>Clinic Departments</span>
          </h2>
          <p className="text-sm text-gray-500 mt-1">Configure and manage clinical divisions and medical units.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2.5 bg-brand hover:bg-brand-hover text-white text-sm font-semibold rounded-xl shadow-md transition flex items-center space-x-2"
        >
          <Plus size={16} />
          <span>{showAddForm ? 'View All Departments' : 'Create Department'}</span>
        </button>
      </div>

      {showAddForm ? (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4 max-w-xl">
          <h3 className="text-lg font-bold text-gray-800 flex items-center space-x-2 border-b border-gray-100 pb-3">
            <Sparkles className="text-brand h-5 w-5" />
            <span>Department Properties</span>
          </h3>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Department Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
              placeholder="Cardiology / Pharmacy / Outpatient"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
              placeholder="Details regarding medical scope, shifts, and equipment..."
              rows={3}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Head of Department (HOD)</label>
            <select
              value={formData.hod}
              onChange={(e) => setFormData({ ...formData, hod: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
            >
              <option value="">No HOD Assigned</option>
              {staffList?.map((staff: any) => (
                <option key={staff._id} value={staff.userId?._id}>{staff.name} ({staff.role})</option>
              ))}
            </select>
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              disabled={addMutation.isPending}
              className="px-6 py-2.5 bg-brand hover:bg-brand-hover text-white text-sm font-semibold rounded-xl shadow-md transition disabled:opacity-50"
            >
              {addMutation.isPending ? 'Creating...' : 'Create Department'}
            </button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {isLoading ? (
            <div className="col-span-full py-20 text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-t-2 border-brand border-solid mx-auto"></div>
            </div>
          ) : !departments || departments.length === 0 ? (
            <div className="col-span-full py-10 text-center text-gray-400 font-medium">No clinic departments registered.</div>
          ) : (
            departments.map((dept: DeptData) => (
              <div key={dept._id} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between hover:shadow-md transition">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="font-extrabold text-gray-800 text-base">{dept.name}</h4>
                    <button
                      onClick={() => handleDelete(dept._id)}
                      className="text-red-500 hover:text-red-700 transition"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 line-clamp-3">{dept.description || 'No description provided.'}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-[11px]">
                  <span className="text-gray-400 font-bold uppercase">HOD:</span>
                  <span className="font-bold text-brand bg-brand/10 px-2 py-0.5 rounded-lg">
                    {dept.hod?.email || 'Unassigned'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDepartments;
