import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api.js';
import { useAuth } from '../store/AuthContext.js';
import { BedDouble, Hotel, ClipboardList, ArrowRight } from 'lucide-react';

export const NurseDashboard: React.FC = () => {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['nurseDashboard'],
    queryFn: async () => {
      const [bedsRes, admissionsRes] = await Promise.all([
        api.get('/hms/ipd/beds'),
        api.get('/hms/ipd/admissions'),
      ]);

      return {
        beds: bedsRes.data.data,
        admissions: admissionsRes.data.data,
      };
    },
  });

  if (isLoading) {
    return <div className="flex h-64 items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-t-2 border-brand border-solid"></div></div>;
  }

  const availableBeds = data?.beds?.filter((bed: any) => bed.status === 'available').length || 0;
  const occupiedBeds = data?.beds?.filter((bed: any) => bed.status === 'occupied').length || 0;
  const activeAdmissions = data?.admissions?.filter((admission: any) => admission.status === 'admitted').length || 0;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900">Nursing Station</h2>
        <p className="text-sm text-gray-500 mt-1">Hello {user?.profile?.name || 'Nurse'}. Track beds, admissions, and ward activity.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          { label: 'Available Beds', count: availableBeds, icon: <BedDouble className="h-6 w-6 text-indigo-600" />, bg: 'bg-indigo-50 border-indigo-100' },
          { label: 'Occupied Beds', count: occupiedBeds, icon: <Hotel className="h-6 w-6 text-pink-600" />, bg: 'bg-pink-50 border-pink-100' },
          { label: 'Active Admissions', count: activeAdmissions, icon: <ClipboardList className="h-6 w-6 text-green-600" />, bg: 'bg-green-50 border-green-100' },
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

      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <h3 className="font-extrabold text-gray-800 text-lg mb-5">Ward Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Link to="/nurse/wards" className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3 hover:bg-purple-50/30 transition">
            <span className="font-semibold text-gray-800">Manage Ward & Bed Allocation</span>
            <ArrowRight className="h-4 w-4 text-brand" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NurseDashboard;