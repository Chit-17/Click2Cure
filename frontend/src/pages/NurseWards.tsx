import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api.js';
import { BedDouble, Users, Hotel, ArrowUpRight, CheckCircle } from 'lucide-react';

interface BedData {
  _id: string;
  bedNumber: string;
  wardId: {
    wardNumber: string;
    wardType: string;
  };
  status: string;
}

interface AdmissionData {
  _id: string;
  patientId?: { email: string };
  bedId?: { bedNumber: string; wardId: { wardNumber: string } };
  admissionDate: string;
  dischargeDate?: string;
  status: string;
  dischargeSummary?: string;
}

export const NurseWards: React.FC = () => {
  const queryClient = useQueryClient();
  const [showAdmitForm, setShowAdmitForm] = useState(false);
  const [selectedAdmission, setSelectedAdmission] = useState<string | null>(null);

  // Admit form states
  const [patientSelect, setPatientSelect] = useState('');
  const [bedSelect, setBedSelect] = useState('');
  const [treatmentNotes, setTreatmentNotes] = useState('');

  // Discharge form state
  const [dischargeSummary, setDischargeSummary] = useState('');

  const { data: patients } = useQuery({
    queryKey: ['patients'],
    queryFn: async () => {
      const res = await api.get('/patients');
      return res.data.data;
    },
  });

  const { data: beds, isLoading: bedsLoading } = useQuery({
    queryKey: ['beds'],
    queryFn: async () => {
      const res = await api.get('/hms/ipd/beds');
      return res.data.data;
    },
  });

  const { data: admissions, isLoading: admLoading } = useQuery({
    queryKey: ['admissions'],
    queryFn: async () => {
      const res = await api.get('/hms/ipd/admissions');
      return res.data.data;
    },
  });

  const admitMutation = useMutation({
    mutationFn: async (payload: any) => {
      await api.post('/hms/ipd/admissions', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['beds'] });
      queryClient.invalidateQueries({ queryKey: ['admissions'] });
      setShowAdmitForm(false);
      setPatientSelect('');
      setBedSelect('');
      setTreatmentNotes('');
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Failed to admit patient');
    },
  });

  const dischargeMutation = useMutation({
    mutationFn: async (payload: { id: string; dischargeSummary: string }) => {
      await api.put(`/hms/ipd/admissions/${payload.id}/discharge`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['beds'] });
      queryClient.invalidateQueries({ queryKey: ['admissions'] });
      setSelectedAdmission(null);
      setDischargeSummary('');
    },
  });

  const handleAdmitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    admitMutation.mutate({
      patientId: patientSelect,
      bedId: bedSelect,
      treatmentNotes,
    });
  };

  const handleDischargeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAdmission) return;
    dischargeMutation.mutate({
      id: selectedAdmission,
      dischargeSummary,
    });
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 flex items-center space-x-2">
            <Hotel className="text-brand h-7 w-7" />
            <span>IPD Ward & Bed Allocation</span>
          </h2>
          <p className="text-sm text-gray-500 mt-1">Manage hospital admissions, bed occupancy registers, and discharges.</p>
        </div>

        <button
          onClick={() => {
            setShowAdmitForm(!showAdmitForm);
            setSelectedAdmission(null);
          }}
          className="px-4 py-2.5 bg-brand hover:bg-brand-hover text-white text-sm font-semibold rounded-xl shadow-md transition flex items-center space-x-2"
        >
          <BedDouble size={16} />
          <span>{showAdmitForm ? 'View Active Admissions' : 'Admit Inpatient'}</span>
        </button>
      </div>

      {showAdmitForm ? (
        <form onSubmit={handleAdmitSubmit} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4 max-w-xl">
          <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3 flex items-center space-x-2">
            <ArrowUpRight className="text-brand" size={18} />
            <span>Bed Admission Request</span>
          </h3>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Select Patient</label>
            <select
              required
              value={patientSelect}
              onChange={(e) => setPatientSelect(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
            >
              <option value="">Choose patient...</option>
              {patients?.map((pat: any) => (
                <option key={pat._id} value={pat.userId?._id}>{pat.name} ({pat.nic})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Select Bed</label>
            <select
              required
              value={bedSelect}
              onChange={(e) => setBedSelect(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
            >
              <option value="">Choose bed...</option>
              {beds
                ?.filter((b: any) => b.status === 'available')
                ?.map((bed: any) => (
                  <option key={bed._id} value={bed._id}>
                    Ward {bed.wardId?.wardNumber} ({bed.wardId?.wardType}) - Bed {bed.bedNumber}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Treatment Description & Intake Notes</label>
            <textarea
              required
              value={treatmentNotes}
              onChange={(e) => setTreatmentNotes(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
              placeholder="e.g. Admitted under observation for severe gastroenteritis. Saline hydration started."
              rows={3}
            />
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              disabled={admitMutation.isPending}
              className="px-6 py-2.5 bg-brand hover:bg-brand-hover text-white text-sm font-semibold rounded-xl shadow-md transition disabled:opacity-50"
            >
              {admitMutation.isPending ? 'Processing Admittance...' : 'Record Admission'}
            </button>
          </div>
        </form>
      ) : selectedAdmission ? (
        <form onSubmit={handleDischargeSubmit} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4 max-w-xl">
          <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3 flex items-center space-x-2">
            <CheckCircle className="text-green-600" size={18} />
            <span>Discharge Settlement</span>
          </h3>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Discharge Summary & Prescription</label>
            <textarea
              required
              value={dischargeSummary}
              onChange={(e) => setDischargeSummary(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
              placeholder="e.g. Patient responded well to treatment. Discharged with directions to take medicines at home. Review in 1 week."
              rows={4}
            />
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-between">
            <button
              type="button"
              onClick={() => setSelectedAdmission(null)}
              className="px-4 py-2 border border-gray-200 text-gray-600 text-xs font-bold rounded-xl hover:bg-gray-50"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={dischargeMutation.isPending}
              className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-xl shadow-md transition disabled:opacity-50"
            >
              {dischargeMutation.isPending ? 'Saving...' : 'Finalize Discharge'}
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          {admLoading ? (
            <div className="py-20 text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-t-2 border-brand border-solid mx-auto"></div>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-purple-50/50 border-b border-gray-200 text-xs font-bold text-gray-500 uppercase tracking-wider">
                  <th className="px-6 py-4">Inpatient Email</th>
                  <th className="px-6 py-4">Bed Location</th>
                  <th className="px-6 py-4">Admission Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Discharge Notes / Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                {!admissions || admissions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-gray-400 font-medium">No active admissions recorded.</td>
                  </tr>
                ) : (
                  admissions.map((adm: AdmissionData) => (
                    <tr key={adm._id} className="hover:bg-purple-50/10 transition">
                      <td className="px-6 py-4 font-semibold text-gray-800">{adm.patientId?.email || 'N/A'}</td>
                      <td className="px-6 py-4">
                        {adm.bedId ? (
                          <span className="font-mono text-xs">
                            Ward {adm.bedId.wardId?.wardNumber || 'N/A'} - Bed {adm.bedId.bedNumber}
                          </span>
                        ) : (
                          <span className="text-gray-400">Released Bed</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-500">{new Date(adm.admissionDate).toLocaleDateString()}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            adm.status === 'discharged'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700 animate-pulse'
                          }`}
                        >
                          {adm.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {adm.status === 'discharged' ? (
                          <span className="text-xs text-gray-600 font-medium italic">"{adm.dischargeSummary}"</span>
                        ) : (
                          <button
                            onClick={() => setSelectedAdmission(adm._id)}
                            className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-lg flex items-center space-x-1"
                          >
                            <span>Discharge Patient</span>
                          </button>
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

export default NurseWards;
