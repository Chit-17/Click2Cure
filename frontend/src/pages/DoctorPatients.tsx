import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api.js';
import { Users, Search } from 'lucide-react';

interface PatientData {
  _id: string;
  name: string;
  nic: string;
  tel: string;
  address: string;
  dob: string;
  userId?: {
    email: string;
  };
}

export const DoctorPatients: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  // We can fetch patients seen by the doctor. The backend `/api/patients` supports searching
  // Let's use `/api/patients` with query filter for doctors. Or doctors can see all clinic patients.
  // In the legacy code, `doctor/patient.php` queries the patients table where patient id is linked in appointments
  // for that doctor's schedule. In our case, listing patients is fine, let's list clinic patients or filter.
  // Let's call `/api/patients` with search.
  const { data: patients, isLoading } = useQuery({
    queryKey: ['doctorPatients', searchTerm],
    queryFn: async () => {
      const response = await api.get(`/patients?search=${searchTerm}`);
      return response.data.data;
    },
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900">Patients Directory</h2>
        <p className="text-sm text-gray-500 mt-1">Review profiles of clinical patients who have visited the clinic.</p>
      </div>

      {/* Search Header */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center">
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            placeholder="Search patient by name or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-brand transition"
          />
        </div>
      </div>

      {/* Table Listing */}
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
                  <th className="px-6 py-4 font-semibold">Patient Name</th>
                  <th className="px-6 py-4 font-semibold">Email</th>
                  <th className="px-6 py-4 font-semibold">NIC & DOB</th>
                  <th className="px-6 py-4 font-semibold">Telephone</th>
                  <th className="px-6 py-4 font-semibold">Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-600">
                {!patients || patients.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-gray-400 font-medium">No patient records found.</td>
                  </tr>
                ) : (
                  patients.map((pat: PatientData) => (
                    <tr key={pat._id} className="hover:bg-purple-50/10">
                      <td className="px-6 py-4 font-bold text-gray-800">
                        <div className="flex items-center space-x-3">
                          <div className="h-9 w-9 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-semibold">
                            {pat.name[0]}
                          </div>
                          <span>{pat.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">{pat.userId?.email || 'N/A'}</td>
                      <td className="px-6 py-4">
                        <span className="block font-semibold text-gray-700">NIC: {pat.nic}</span>
                        <span className="text-xs text-gray-400">DOB: {new Date(pat.dob).toLocaleDateString()}</span>
                      </td>
                      <td className="px-6 py-4 font-medium">{pat.tel}</td>
                      <td className="px-6 py-4 max-w-xs truncate text-gray-500">{pat.address}</td>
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

export default DoctorPatients;
