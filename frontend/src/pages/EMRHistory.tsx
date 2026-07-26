import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api.js';
import { useAuth } from '../store/AuthContext.js';
import { FileText, Plus, ShieldCheck, Calendar, Activity } from 'lucide-react';

interface EMRRecordData {
  _id: string;
  diagnoses: string[];
  allergies: string[];
  vaccinations: string[];
  clinicalNotes: string;
  prescriptions: { medicineName: string; dosage: string; duration: string; instructions: string }[];
  doctorId?: { email: string };
  recordedAt: string;
}

export const EMRHistory: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedPatient, setSelectedPatient] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // New EMR record states
  const [diagnoses, setDiagnoses] = useState('');
  const [allergies, setAllergies] = useState('');
  const [vaccinations, setVaccinations] = useState('');
  const [clinicalNotes, setClinicalNotes] = useState('');
  
  // Single prescription input
  const [medName, setMedName] = useState('');
  const [dosage, setDosage] = useState('');
  const [duration, setDuration] = useState('');
  const [instructions, setInstructions] = useState('');
  const [prescriptions, setPrescriptions] = useState<any[]>([]);

  const { data: patients } = useQuery({
    queryKey: ['patients'],
    queryFn: async () => {
      const res = await api.get('/patients');
      return res.data.data;
    },
    enabled: user?.role === 'doctor' || user?.role === 'superadmin',
  });

  const activePatientId = user?.role === 'patient' ? user.id : selectedPatient;

  const { data: emrRecords, isLoading } = useQuery({
    queryKey: ['emrRecords', activePatientId],
    queryFn: async () => {
      if (!activePatientId) return [];
      const res = await api.get(`/hms/emr/${activePatientId}`);
      return res.data.data;
    },
    enabled: !!activePatientId,
  });

  const addMutation = useMutation({
    mutationFn: async (payload: any) => {
      await api.post('/hms/emr', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emrRecords', activePatientId] });
      setShowAddForm(false);
      setDiagnoses('');
      setAllergies('');
      setVaccinations('');
      setClinicalNotes('');
      setPrescriptions([]);
    },
  });

  const handleAddPrescription = () => {
    if (!medName || !dosage) return;
    setPrescriptions([...prescriptions, { medicineName: medName, dosage, duration, instructions }]);
    setMedName('');
    setDosage('');
    setDuration('');
    setInstructions('');
  };

  const handleRemovePrescription = (idx: number) => {
    setPrescriptions(prescriptions.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePatientId) return;

    addMutation.mutate({
      patientId: activePatientId,
      diagnoses: diagnoses.split(',').map((s) => s.trim()).filter(Boolean),
      allergies: allergies.split(',').map((s) => s.trim()).filter(Boolean),
      vaccinations: vaccinations.split(',').map((s) => s.trim()).filter(Boolean),
      clinicalNotes,
      prescriptions,
    });
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 flex items-center space-x-2">
            <FileText className="text-brand h-7 w-7" />
            <span>Electronic Medical Record (EMR)</span>
          </h2>
          <p className="text-sm text-gray-500 mt-1">Review diagnostic histories, clinical timelines, vaccines, and prescriptions.</p>
        </div>

        {user?.role === 'doctor' && activePatientId && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4 py-2.5 bg-brand hover:bg-brand-hover text-white text-sm font-semibold rounded-xl shadow-md transition flex items-center space-x-2"
          >
            <Plus size={16} />
            <span>{showAddForm ? 'View Patient EMR' : 'Log Clinical Record'}</span>
          </button>
        )}
      </div>

      {/* Select Patient (if doctor/admin) */}
      {user?.role !== 'patient' && (
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center space-x-4 max-w-md">
          <label className="text-xs font-bold text-gray-500 uppercase flex-shrink-0">Choose Patient:</label>
          <select
            value={selectedPatient}
            onChange={(e) => {
              setSelectedPatient(e.target.value);
              setShowAddForm(false);
            }}
            className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
          >
            <option value="">Choose patient profile...</option>
            {patients?.map((pat: any) => (
              <option key={pat._id} value={pat.userId?._id}>{pat.name} ({pat.nic})</option>
            ))}
          </select>
        </div>
      )}

      {showAddForm && activePatientId ? (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4 max-w-3xl">
          <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3 flex items-center space-x-2">
            <Activity className="text-brand animate-pulse" size={18} />
            <span>Record Diagnostic Details</span>
          </h3>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Diagnoses (comma separated)</label>
              <input
                type="text"
                value={diagnoses}
                onChange={(e) => setDiagnoses(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none"
                placeholder="Hypertension, Diabetes Type 2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Allergies (comma separated)</label>
              <input
                type="text"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none"
                placeholder="Penicillin, Peanuts"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Vaccinations (comma separated)</label>
              <input
                type="text"
                value={vaccinations}
                onChange={(e) => setVaccinations(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none"
                placeholder="COVID-19 Booster, Influenza"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Clinical Consultation Notes</label>
            <textarea
              required
              value={clinicalNotes}
              onChange={(e) => setClinicalNotes(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none"
              placeholder="Clinical observation, symptoms reported, and patient care recommendation notes..."
              rows={3}
            />
          </div>

          {/* Add Prescription Sub-Form */}
          <div className="border border-dashed border-gray-200 p-4 rounded-xl space-y-3">
            <h4 className="text-xs font-bold text-gray-700 uppercase">Write Medical Prescription</h4>
            <div className="grid grid-cols-4 gap-3">
              <input
                type="text"
                placeholder="Medicine"
                value={medName}
                onChange={(e) => setMedName(e.target.value)}
                className="px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-xs focus:outline-none"
              />
              <input
                type="text"
                placeholder="Dosage (e.g. 500mg, 1-0-1)"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                className="px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-xs focus:outline-none"
              />
              <input
                type="text"
                placeholder="Duration (e.g. 5 Days)"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-xs focus:outline-none"
              />
              <input
                type="text"
                placeholder="Instructions"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                className="px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-xs focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleAddPrescription}
              className="px-3 py-1.5 bg-brand text-white text-[11px] font-bold rounded-lg hover:bg-brand-hover transition"
            >
              Add Medicine to Prescription
            </button>

            {prescriptions.length > 0 && (
              <div className="mt-3 space-y-1">
                {prescriptions.map((p, i) => (
                  <div key={i} className="flex justify-between items-center text-xs bg-gray-50 p-2 rounded-lg border border-gray-100">
                    <span>
                      <strong className="text-brand">{p.medicineName}</strong> - {p.dosage} for {p.duration} ({p.instructions})
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemovePrescription(i)}
                      className="text-red-500 font-bold hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              disabled={addMutation.isPending}
              className="px-6 py-2.5 bg-brand hover:bg-brand-hover text-white text-sm font-semibold rounded-xl shadow-md transition disabled:opacity-50"
            >
              {addMutation.isPending ? 'Logging EMR...' : 'Save Clinical Record'}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          {isLoading ? (
            <div className="py-20 text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-t-2 border-brand border-solid mx-auto"></div>
            </div>
          ) : !emrRecords || emrRecords.length === 0 ? (
            <div className="bg-white p-10 rounded-2xl border border-gray-200 text-center text-gray-400 font-medium">
              No EMR diagnosis history found for this patient profile.
            </div>
          ) : (
            emrRecords.map((rec: EMRRecordData) => (
              <div key={rec._id} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
                <div className="flex justify-between items-start border-b border-gray-100 pb-3">
                  <div className="flex items-center space-x-2">
                    <ShieldCheck className="text-green-600 h-5 w-5" />
                    <span className="font-extrabold text-gray-800 text-sm">Consulting Doctor: {rec.doctorId?.email}</span>
                  </div>
                  <span className="text-xs text-gray-400 font-semibold flex items-center space-x-1">
                    <Calendar size={13} />
                    <span>{new Date(rec.recordedAt).toLocaleString()}</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="font-bold text-gray-400 uppercase tracking-wider block mb-1">Diagnoses</span>
                    <div className="flex flex-wrap gap-1.5">
                      {rec.diagnoses.map((d, idx) => (
                        <span key={idx} className="bg-brand/10 text-brand px-2 py-0.5 rounded font-bold uppercase">{d}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="font-bold text-gray-400 uppercase tracking-wider block mb-1">Allergies</span>
                    <div className="flex flex-wrap gap-1.5">
                      {rec.allergies.map((a, idx) => (
                        <span key={idx} className="bg-red-100 text-red-700 px-2 py-0.5 rounded font-bold uppercase">{a}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="font-bold text-gray-400 uppercase tracking-wider block mb-1">Vaccinations</span>
                    <div className="flex flex-wrap gap-1.5">
                      {rec.vaccinations.map((v, idx) => (
                        <span key={idx} className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-bold uppercase">{v}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="text-sm text-gray-700 bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <h4 className="font-bold text-gray-800 text-xs mb-1 uppercase text-gray-400 tracking-wider">Clinical Observations</h4>
                  <p className="whitespace-pre-line text-xs font-semibold leading-relaxed text-gray-600">{rec.clinicalNotes}</p>
                </div>

                {rec.prescriptions && rec.prescriptions.length > 0 && (
                  <div className="space-y-2">
                    <span className="font-bold text-gray-400 uppercase tracking-wider text-[11px] block">Prescribed Medicines</span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                      {rec.prescriptions.map((p, idx) => (
                        <div key={idx} className="flex justify-between items-center bg-purple-50/50 p-2.5 rounded-lg border border-purple-100/50">
                          <span className="font-bold text-gray-800">{p.medicineName}</span>
                          <span className="text-gray-500 font-semibold">{p.dosage} | {p.duration} | {p.instructions}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default EMRHistory;
