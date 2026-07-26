import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../store/AuthContext.js';
import api from '../services/api.js';
import { Check, ShieldAlert } from 'lucide-react';

export const PatientSettings: React.FC = () => {
  const { user, updateUser, logout } = useAuth();
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Format date to YYYY-MM-DD for input element
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const month = '' + (d.getMonth() + 1);
    const day = '' + d.getDate();
    const year = d.getFullYear();

    return [year, month.padStart(2, '0'), day.padStart(2, '0')].join('-');
  };

  const { register, handleSubmit } = useForm({
    defaultValues: {
      name: user?.profile?.name || '',
      email: user?.email || '',
      nic: user?.profile?.nic || '',
      tel: user?.profile?.tel || '',
      address: user?.profile?.address || '',
      dob: formatDate(user?.profile?.dob),
      password: '',
    },
  });

  const onSubmit = async (data: any) => {
    setSuccessMsg(null);
    setErrorMsg(null);
    setLoading(true);

    try {
      const response = await api.put('/auth/profile', data);
      if (response.data.success) {
        setSuccessMsg('Settings updated successfully.');
        updateUser(response.data.user);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to update profile settings.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (
      window.confirm(
        'WARNING: Are you sure you want to delete your Patient account? This will cancel all your active appointments and permanently delete your profile data!'
      )
    ) {
      try {
        const response = await api.delete('/auth/account');
        if (response.data.success) {
          alert('Account deleted successfully. We are sorry to see you go!');
          logout();
        }
      } catch (err: any) {
        alert(err.response?.data?.message || 'Failed to delete account.');
      }
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-6 text-left">
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900">Profile Settings</h2>
        <p className="text-sm text-gray-500 mt-1">Manage patient profile configurations and password settings.</p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-green-50 border border-green-100 flex items-center space-x-2 text-green-700 text-sm">
          <Check size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-100 flex items-center space-x-2 text-red-600 text-sm">
          <ShieldAlert size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Full Name</label>
            <input
              type="text"
              required
              {...register('name')}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand transition"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Email Address</label>
            <input
              type="email"
              required
              {...register('email')}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand transition"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">NIC</label>
            <input
              type="text"
              required
              {...register('nic')}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand transition"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Date of Birth</label>
            <input
              type="date"
              required
              {...register('dob')}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand transition"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Telephone</label>
          <input
            type="tel"
            required
            {...register('tel')}
            className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand transition"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Physical Address</label>
          <input
            type="text"
            required
            {...register('address')}
            className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand transition"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
            New Password <span className="text-gray-400 font-medium lowercase">(leave blank to keep current)</span>
          </label>
          <input
            type="password"
            {...register('password')}
            className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand transition"
            placeholder="••••••••"
          />
        </div>

        <div className="pt-4 flex justify-between items-center">
          <button
            type="button"
            onClick={handleDeleteAccount}
            className="text-xs font-bold text-red-600 hover:underline"
          >
            Delete Account
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-brand hover:bg-brand-hover text-white text-sm font-semibold rounded-xl shadow-md transition disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PatientSettings;
