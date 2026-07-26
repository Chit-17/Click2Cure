import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api.js';
import { useAuth } from '../store/AuthContext.js';
import { Beaker, FlaskConical, Plus, Upload, Check } from 'lucide-react';

interface LabRequestData {
  _id: string;
  patientId?: { email: string };
  doctorId?: { email: string };
  testId?: { testName: string; cost: number };
  status: string;
  sampleDetails: string;
  resultText?: string;
  reportFileUrl?: string;
  requestedDate: string;
}

export const LabRequests: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);

  // Form states for creating request
  const [patientSelect, setPatientSelect] = useState('');
  const [testSelect, setTestSelect] = useState('');
  const [sampleDetails, setSampleDetails] = useState('');

  // Form states for uploading result
  const [resultText, setResultText] = useState('');
  const [reportUrl, setReportUrl] = useState('');
  const [statusVal, setStatusVal] = useState('completed');

  const { data: patients } = useQuery({
    queryKey: ['patients'],
    queryFn: async () => {
      const res = await api.get('/patients');
      return res.data.data;
    },
    enabled: user?.role === 'doctor' || user?.role === 'superadmin',
  });

  const { data: tests } = useQuery({
    queryKey: ['labTests'],
    queryFn: async () => {
      const res = await api.get('/hms/lab/tests');
      return res.data.data;
    },
  });

  const { data: requests, isLoading } = useQuery({
    queryKey: ['labRequests'],
    queryFn: async () => {
      const res = await api.get('/hms/lab/requests');
      return res.data.data;
    },
  });

  const requestMutation = useMutation({
    mutationFn: async (payload: any) => {
      await api.post('/hms/lab/requests', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['labRequests'] });
      setShowAddForm(false);
      setPatientSelect('');
      setTestSelect('');
      setSampleDetails('');
    },
  });

  const resultMutation = useMutation({
    mutationFn: async (payload: { id: string; status: string; resultText: string; reportFileUrl: string }) => {
      if (payload.status === 'sample_collected') {
        await api.post(`/hms/lab/requests/${payload.id}/sample`, { sampleDetails: sampleDetails });
        return;
      }

      await api.put(`/hms/lab/requests/${payload.id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['labRequests'] });
      setSelectedRequest(null);
      setResultText('');
      setReportUrl('');
    },
  });

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    requestMutation.mutate({
      patientId: patientSelect,
      testId: testSelect,
      sampleDetails,
    });
  };

  const handleResultSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) return;
    resultMutation.mutate({
      id: selectedRequest,
      status: statusVal,
      resultText,
      reportFileUrl: reportUrl,
    });
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 flex items-center space-x-2">
            <Beaker className="text-brand h-7 w-7" />
            <span>Laboratory Department</span>
          </h2>
          <p className="text-sm text-gray-500 mt-1">Manage laboratory test requests, sample states, and diagnostics reporting.</p>
        </div>

        {user?.role === 'doctor' && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4 py-2.5 bg-brand hover:bg-brand-hover text-white text-sm font-semibold rounded-xl shadow-md transition flex items-center space-x-2"
          >
            <Plus size={16} />
            <span>{showAddForm ? 'View Lab Queue' : 'Request Lab Test'}</span>
          </button>
        )}
      </div>

      {showAddForm ? (
        <form onSubmit={handleRequestSubmit} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4 max-w-xl">
          <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3 flex items-center space-x-2">
            <FlaskConical className="text-brand" size={18} />
            <span>Request Diagnostic Panel</span>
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
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Select Laboratory Test</label>
            <select
              required
              value={testSelect}
              onChange={(e) => setTestSelect(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
            >
              <option value="">Choose test type...</option>
              {tests?.map((t: any) => (
                <option key={t._id} value={t._id}>{t.testName} (₹{t.cost.toFixed(2)})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Sample Details & Notes</label>
            <textarea
              required
              value={sampleDetails}
              onChange={(e) => setSampleDetails(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
              placeholder="e.g. Fasting blood sample, Urine sample"
              rows={2}
            />
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              disabled={requestMutation.isPending}
              className="px-6 py-2.5 bg-brand hover:bg-brand-hover text-white text-sm font-semibold rounded-xl shadow-md transition disabled:opacity-50"
            >
              {requestMutation.isPending ? 'Submitting...' : 'Submit Lab Request'}
            </button>
          </div>
        </form>
      ) : selectedRequest ? (
        <form onSubmit={handleResultSubmit} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4 max-w-xl">
          <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3">Upload Lab Test Report</h3>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Status Checkpoint</label>
            <select
              value={statusVal}
              onChange={(e) => setStatusVal(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
            >
              <option value="sample_collected">Sample Collected</option>
              <option value="processing">Processing</option>
              <option value="completed">Completed / Upload Report</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Diagnostic Observations</label>
            <textarea
              required={statusVal === 'completed'}
              value={resultText}
              onChange={(e) => setResultText(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
              placeholder="e.g. Haemoglobin levels: 14.2 g/dL (Normal). Urine culture: No growth detected."
              rows={4}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Report File URL (Optional)</label>
            <input
              type="url"
              value={reportUrl}
              onChange={(e) => setReportUrl(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
              placeholder="https://s3.amazonaws.com/click2cure-reports/rep-102.pdf"
            />
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-between">
            <button
              type="button"
              onClick={() => setSelectedRequest(null)}
              className="px-4 py-2 border border-gray-200 text-gray-600 text-xs font-bold rounded-xl hover:bg-gray-50"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={resultMutation.isPending}
              className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-xl shadow-md transition disabled:opacity-50"
            >
              {resultMutation.isPending ? 'Updating...' : 'Save Lab Report'}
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
                  <th className="px-6 py-4">Patient Email</th>
                  <th className="px-6 py-4">Test Name</th>
                  <th className="px-6 py-4">Sample Specimen</th>
                  <th className="px-6 py-4">Collected</th>
                  <th className="px-6 py-4">Request Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Report / Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                {!requests || requests.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-gray-400 font-medium">No lab requests in queue.</td>
                  </tr>
                ) : (
                  requests.map((req: LabRequestData) => (
                    <tr key={req._id} className="hover:bg-purple-50/10 transition">
                      <td className="px-6 py-4 font-semibold text-gray-800">{req.patientId?.email || 'N/A'}</td>
                      <td className="px-6 py-4 font-bold text-gray-900">{req.testId?.testName || 'Panel test'}</td>
                      <td className="px-6 py-4 text-xs text-gray-500">{req.sampleDetails}</td>
                      <td className="px-6 py-4 text-xs text-gray-500">{req.status === 'sample_collected' || req.status === 'processing' || req.status === 'completed' ? 'Yes' : 'No'}</td>
                      <td className="px-6 py-4 text-xs text-gray-500">{new Date(req.requestedDate).toLocaleDateString()}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            req.status === 'completed'
                              ? 'bg-green-100 text-green-700'
                              : req.status === 'processing'
                              ? 'bg-blue-100 text-blue-700'
                              : req.status === 'sample_collected'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {req.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {req.status === 'completed' ? (
                          <div className="space-y-1">
                            <p className="text-xs text-gray-600 font-medium italic">"{req.resultText}"</p>
                            {req.reportFileUrl && (
                              <a
                                href={req.reportFileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs font-bold text-brand hover:underline block"
                              >
                                View PDF Report
                              </a>
                            )}
                          </div>
                        ) : req.status !== 'sample_collected' && (user?.role === 'labtech' || user?.role === 'superadmin') ? (
                          <button
                            onClick={() => {
                              setSelectedRequest(req._id);
                              setStatusVal('sample_collected');
                              setResultText(req.sampleDetails);
                            }}
                            className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg flex items-center space-x-1"
                          >
                            <span>Collect Sample</span>
                          </button>
                        ) : (user?.role === 'labtech' || user?.role === 'superadmin') ? (
                          <button
                            onClick={() => {
                              setSelectedRequest(req._id);
                              setStatusVal(req.status);
                            }}
                            className="px-3 py-1 bg-brand hover:bg-brand-hover text-white text-xs font-bold rounded-lg flex items-center space-x-1"
                          >
                            <Upload size={12} />
                            <span>Upload Results</span>
                          </button>
                        ) : (
                          <span className="text-gray-400 text-xs">Awaiting processing</span>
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

export default LabRequests;
