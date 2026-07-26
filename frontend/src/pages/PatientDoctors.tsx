import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api.js';
import { Search, UserRound } from 'lucide-react';

interface DoctorData {
  _id: string;
  name: string;
  nic: string;
  tel: string;
  specialty: number;
  userId?: {
    email: string;
  };
}

export const PatientDoctors: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch specialties
  const { data: specData } = useQuery({
    queryKey: ['specialties'],
    queryFn: async () => {
      const response = await api.get('/doctors/specialties');
      return response.data.data;
    },
  });

  // Fetch doctors
  const { data: doctors, isLoading } = useQuery({
    queryKey: ['doctors', searchTerm],
    queryFn: async () => {
      const response = await api.get(`/doctors?search=${searchTerm}`);
      return response.data.data;
    },
  });

  const getSpecialtyName = (id: number) => {
    if (!specData) return 'Loading...';
    const found = specData.find((s: any) => s.id === id);
    return found ? found.sname : `Specialty ID ${id}`;
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900">All Doctors</h2>
        <p className="text-sm text-gray-500 mt-1">Browse clinic specialists and view their consulting details.</p>
      </div>

      {/* Search Header */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center">
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            placeholder="Search Doctor by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-brand transition"
          />
        </div>
      </div>

      {/* Grid listing of doctors */}
      {isLoading ? (
        <div className="py-20 text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-t-2 border-brand border-solid mx-auto"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {!doctors || doctors.length === 0 ? (
            <div className="col-span-full py-10 text-center text-gray-400 font-medium">No doctors found.</div>
          ) : (
            doctors.map((doc: DoctorData) => (
              <div key={doc._id} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between hover:shadow-md transition">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-full bg-brand/10 text-brand flex items-center justify-center font-bold">
                      {doc.name[0]}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-gray-800 text-base">{doc.name}</h4>
                      <p className="text-xs text-gray-400">{doc.userId?.email || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="pt-2">
                    <span className="bg-brand/10 text-brand text-xs font-bold px-3 py-1 rounded-full">
                      {getSpecialtyName(doc.specialty)}
                    </span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                  <span>NIC: {doc.nic}</span>
                  <span className="font-semibold text-gray-700">{doc.tel}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default PatientDoctors;
