import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api.js';
import { Users, UserPlus, Shield, Sparkles, Building } from 'lucide-react';

interface StaffData {
  _id: string;
  name: string;
  nic: string;
  tel: string;
  role: string;
  userId?: {
    email: string;
  };
  departmentId?: {
    name: string;
  };
}

export const AdminStaff: React.FC = () => {
  const queryClient = useQueryClient();
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    nic: '',
    tel: '',
    role: 'nurse',
    departmentId: '',
  });

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: async () => {
      const res = await api.get('/hms/departments');
      return res.data.data;
    },
  });

  const { data: staffList, isLoading } = useQuery({
    queryKey: ['staffList'],
    queryFn: async () => {
      const res = await api.get('/hms/staff');
      return res.data.data;
    },
  });

  const addMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      await api.post('/hms/staff', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staffList'] });
      setShowAddForm(false);
      setFormData({
        email: '',
        password: '',
        name: '',
        nic: '',
        tel: '',
        role: 'nurse',
        departmentId: '',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addMutation.mutate(formData);
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 flex items-center space-x-2">
            <Users className="text-brand h-7 w-7" />
            <span>Staff Management</span>
          </h2>
          <p className="text-sm text-gray-500 mt-1">Register and monitor medical staff across clinic departments.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2.5 bg-brand hover:bg-brand-hover text-white text-sm font-semibold rounded-xl shadow-md transition flex items-center space-x-2"
        >
          <UserPlus size={16} />
          <span>{showAddForm ? 'View Listings' : 'Register New Staff'}</span>
        </button>
      </div>

      {showAddForm ? (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4 max-w-2xl">
          <h3 className="text-lg font-bold text-gray-800 flex items-center space-x-2 border-b border-gray-100 pb-3">
            <Sparkles className="text-brand h-5 w-5" />
            <span>New Employee Credentials & Details</span>
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Full Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
                placeholder="Nurse Jane Doe"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Email Address</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
                placeholder="jane@click2cure.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Password</label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">NIC Card Number</label>
              <input
                type="text"
                required
                value={formData.nic}
                onChange={(e) => setFormData({ ...formData, nic: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
                placeholder="12345-6789012-3"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Telephone</label>
              <input
                type="tel"
                required
                value={formData.tel}
                onChange={(e) => setFormData({ ...formData, tel: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
                placeholder="+91 XXXXX XXXXX"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Role Group</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
              >
                <option value="nurse">Nurse</option>
                <option value="receptionist">Receptionist</option>
                <option value="pharmacist">Pharmacist</option>
                <option value="labtech">Lab Technician</option>
                <option value="admin">Admin / HOD</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Assigned Dept</label>
              <select
                value={formData.departmentId}
                onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
              >
                <option value="">No Department</option>
                {departments?.map((dept: any) => (
                  <option key={dept._id} value={dept._id}>{dept.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              disabled={addMutation.isPending}
              className="px-6 py-2.5 bg-brand hover:bg-brand-hover text-white text-sm font-semibold rounded-xl shadow-md transition disabled:opacity-50"
            >
              {addMutation.isPending ? 'Registering...' : 'Register Employee'}
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="py-20 text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-t-2 border-brand border-solid mx-auto"></div>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-purple-50/50 border-b border-gray-200 text-xs font-bold text-gray-500 uppercase tracking-wider">
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Role Group</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">NIC</th>
                  <th className="px-6 py-4">Telephone</th>
                  <th className="px-6 py-4">Department</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                {!staffList || staffList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-gray-400 font-medium">No registered staff found.</td>
                  </tr>
                ) : (
                  staffList.map((staff: StaffData) => (
                    <tr key={staff._id} className="hover:bg-purple-50/10 transition">
                      <td className="px-6 py-4 font-bold text-gray-800">{staff.name}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-brand/10 text-brand">
                          <Shield size={12} />
                          <span>{staff.role}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-500">{staff.userId?.email || 'N/A'}</td>
                      <td className="px-6 py-4 font-mono text-xs">{staff.nic}</td>
                      <td className="px-6 py-4">{staff.tel}</td>
                      <td className="px-6 py-4 font-semibold text-gray-600">
                        {staff.departmentId ? (
                          <span className="flex items-center space-x-1 text-primary">
                            <Building size={14} />
                            <span>{staff.departmentId.name}</span>
                          </span>
                        ) : (
                          <span className="text-gray-400 font-normal">None</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminStaff;
