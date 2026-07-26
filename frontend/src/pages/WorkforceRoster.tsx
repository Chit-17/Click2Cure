import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api.js';
import { useAuth } from '../store/AuthContext.js';
import { useWebSocket } from '../hooks/useWebSocket.js';
import {
  Users,
  Clock,
  Calendar,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Plus,
  RefreshCw,
  Eye,
  Check,
  X,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

export const WorkforceRoster: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'live' | 'shifts' | 'requests' | 'attendance'>('live');
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [responseMsg, setResponseMsg] = useState('');

  // Form states for Shift Assignment
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [selectedShift, setSelectedShift] = useState('');
  const [assignDate, setAssignDate] = useState('');

  // Date range for Weekly Roster (defaulting to current week)
  const getWeekDates = () => {
    const today = new Date();
    const first = today.getDate() - today.getDay(); // Sunday
    const week = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(today.setDate(first + i));
      d.setHours(0,0,0,0);
      week.push(d);
    }
    return week;
  };
  const weekDates = getWeekDates();
  const startDateStr = weekDates[0].toISOString().split('T')[0];
  const endDateStr = weekDates[6].toISOString().split('T')[0];

  // Queries
  const { data: analytics, isLoading: analyticsLoading, refetch: refetchAnalytics } = useQuery({
    queryKey: ['workforceAnalytics'],
    queryFn: async () => {
      const res = await api.get('/workforce/analytics');
      return res.data.data;
    },
  });

  const { data: liveStatus, isLoading: liveLoading, refetch: refetchLive } = useQuery({
    queryKey: ['liveStatus'],
    queryFn: async () => {
      const res = await api.get('/workforce/availability/live');
      return res.data.data;
    },
  });

  const { data: weeklyAssignments, isLoading: rosterLoading, refetch: refetchWeekly } = useQuery({
    queryKey: ['weeklyAssignments', startDateStr, endDateStr],
    queryFn: async () => {
      const res = await api.get(`/workforce/shifts/weekly?startDate=${startDateStr}&endDate=${endDateStr}`);
      return res.data.data;
    },
  });

  const { data: shiftRequests, isLoading: requestsLoading, refetch: refetchRequests } = useQuery({
    queryKey: ['shiftRequests'],
    queryFn: async () => {
      const res = await api.get('/workforce/shifts/requests');
      return res.data.data;
    },
  });

  const { data: shiftsList } = useQuery({
    queryKey: ['shiftsList'],
    queryFn: async () => {
      const res = await api.get('/workforce/shifts');
      return res.data.data;
    },
  });

  const { data: staffList } = useQuery({
    queryKey: ['adminStaffList'],
    queryFn: async () => {
      const res = await api.get('/hms/staff');
      return res.data.data;
    },
  });

  const { data: doctorsList } = useQuery({
    queryKey: ['adminDoctorsList'],
    queryFn: async () => {
      const res = await api.get('/doctors');
      return res.data.data;
    },
  });

  // WebSocket hook to capture live updates
  useWebSocket((msg) => {
    if (msg.type === 'EMPLOYEE_STATUS_UPDATE') {
      console.log('Live status update received:', msg.data);
      // Invalidate and refetch queries to update UI dynamically
      queryClient.invalidateQueries({ queryKey: ['liveStatus'] });
      queryClient.invalidateQueries({ queryKey: ['workforceAnalytics'] });
    }
  });

  // Mutations
  const assignMutation = useMutation({
    mutationFn: async (payload: any) => {
      const res = await api.post('/workforce/shifts/assign', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weeklyAssignments'] });
      setAssignModalOpen(false);
      setSelectedEmployee('');
      setSelectedShift('');
      setAssignDate('');
      alert('Shift assigned successfully!');
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Failed to assign shift');
    },
  });

  const requestActionMutation = useMutation({
    mutationFn: async ({ id, status, responseMessage }: { id: string; status: 'approved' | 'rejected'; responseMessage: string }) => {
      const res = await api.post(`/workforce/shifts/requests/${id}/action`, { status, responseMessage });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shiftRequests'] });
      queryClient.invalidateQueries({ queryKey: ['weeklyAssignments'] });
      setActionModalOpen(false);
      setSelectedRequest(null);
      setResponseMsg('');
      alert('Request actioned successfully!');
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Failed to action shift request');
    },
  });

  const handleAssignShift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee || !selectedShift || !assignDate) {
      alert('Please fill out all fields');
      return;
    }
    assignMutation.mutate({
      userId: selectedEmployee,
      shiftId: selectedShift,
      date: assignDate,
    });
  };

  const handleActionRequest = (status: 'approved' | 'rejected') => {
    if (!selectedRequest) return;
    requestActionMutation.mutate({
      id: selectedRequest._id,
      status,
      responseMessage: responseMsg,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500 text-green-500';
      case 'on_break': return 'bg-yellow-500 text-yellow-500';
      case 'busy':
      case 'in_consultation':
      case 'in_surgery': return 'bg-purple-500 text-purple-500';
      case 'offline':
      default: return 'bg-gray-400 text-gray-400';
    }
  };

  // Combine employees list for dropdown
  const allEmployeesDropdown = [
    ...(doctorsList || []).map((d: any) => ({ id: d.userId?._id || d.userId, name: `${d.name} (Doctor)` })),
    ...(staffList || []).map((s: any) => ({ id: s.userId?._id || s.userId, name: `${s.name} (${s.role})` })),
  ].filter(e => e.id);

  const getShiftNameForEmployeeAndDate = (userId: string, date: Date) => {
    const targetDateStr = date.toISOString().split('T')[0];
    const match = (weeklyAssignments || []).find((a: any) => {
      const aDateStr = new Date(a.date).toISOString().split('T')[0];
      return a.userId?._id === userId && aDateStr === targetDateStr;
    });
    return match ? match.shiftId?.name : '-';
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900">Workforce & Shift Roster</h2>
          <p className="text-sm text-gray-500 mt-1">
            {user?.role === 'superadmin' ? 'Global Hospital Operations Control Center' : `Department-scoped Roster for Clinical Operations`}
          </p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => { refetchAnalytics(); refetchLive(); refetchWeekly(); refetchRequests(); }}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100 font-semibold rounded-xl text-sm transition-all"
          >
            <RefreshCw size={16} />
            <span>Sync Live</span>
          </button>
          <button
            onClick={() => setAssignModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-brand text-white font-semibold rounded-xl text-sm shadow-md hover:bg-brand-dark transition-all"
          >
            <Plus size={16} />
            <span>Assign Shift</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Punched In Today</span>
            <h3 className="text-3xl font-extrabold text-gray-800 mt-1">
              {analytics?.employeePresence?.online || 0}
            </h3>
          </div>
          <div className="p-3.5 bg-green-50 rounded-xl text-green-600 shadow-inner">
            <Users className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">On Break</span>
            <h3 className="text-3xl font-extrabold text-gray-800 mt-1">
              {analytics?.employeePresence?.break || 0}
            </h3>
          </div>
          <div className="p-3.5 bg-yellow-50 rounded-xl text-yellow-600 shadow-inner">
            <Clock className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Busy / In Surgery</span>
            <h3 className="text-3xl font-extrabold text-gray-800 mt-1">
              {analytics?.employeePresence?.busy || 0}
            </h3>
          </div>
          <div className="p-3.5 bg-purple-50 rounded-xl text-purple-600 shadow-inner">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Swap Requests</span>
            <h3 className="text-3xl font-extrabold text-gray-800 mt-1">
              {shiftRequests?.filter((r: any) => r.status === 'pending').length || 0}
            </h3>
          </div>
          <div className="p-3.5 bg-blue-50 rounded-xl text-blue-600 shadow-inner">
            <AlertTriangle className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="border-b border-gray-100 flex overflow-x-auto">
          {[
            { id: 'live', label: 'Live Presence Tracking' },
            { id: 'shifts', label: 'Weekly Schedule Grid' },
            { id: 'requests', label: 'Shift Swap Requests' },
            { id: 'attendance', label: 'Daily Attendance Audits' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-6 py-4 text-sm font-semibold border-b-2 whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'border-brand text-brand bg-purple-50/20'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* 1. Live Presence */}
          {activeTab === 'live' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 font-bold">
                    <th className="pb-3">Employee Name</th>
                    <th className="pb-3">Role</th>
                    <th className="pb-3">Email Address</th>
                    <th className="pb-3">Current Availability</th>
                    <th className="pb-3 text-right">Status Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-600">
                  {liveLoading ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-gray-400">Loading live tracking feed...</td>
                    </tr>
                  ) : !liveStatus || liveStatus.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-gray-400">No employees currently registered.</td>
                    </tr>
                  ) : (
                    liveStatus.map((emp: any) => (
                      <tr key={emp.userId} className="hover:bg-purple-50/10">
                        <td className="py-4 font-semibold text-gray-800 flex items-center space-x-2">
                          <span className={`inline-block h-2.5 w-2.5 rounded-full ${getStatusColor(emp.status)}`}></span>
                          <span>{emp.name}</span>
                        </td>
                        <td className="py-4 capitalize font-medium">{emp.role}</td>
                        <td className="py-4">{emp.email}</td>
                        <td className="py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                            emp.status === 'online' ? 'bg-green-50 text-green-600 border border-green-200' :
                            emp.status === 'on_break' ? 'bg-yellow-50 text-yellow-600 border border-yellow-200' :
                            ['busy', 'in_consultation', 'in_surgery'].includes(emp.status) ? 'bg-purple-50 text-purple-600 border border-purple-200' :
                            'bg-gray-50 text-gray-500 border border-gray-200'
                          }`}>
                            {emp.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-4 text-right">
                          <span className="text-xs font-semibold text-gray-400">Tracked Live</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* 2. Weekly Schedule Grid */}
          {activeTab === 'shifts' && (
            <div>
              <div className="mb-4 flex justify-between items-center">
                <span className="text-sm font-semibold text-gray-500">
                  Week Date Range: <span className="text-gray-800 font-bold">{startDateStr} to {endDateStr}</span>
                </span>
                <span className="text-xs text-gray-400">Double click an empty cell or click top right button to assign shifts</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border border-gray-100 rounded-xl overflow-hidden text-sm">
                  <thead>
                    <tr className="bg-gray-50 text-gray-600 font-bold border-b border-gray-100">
                      <th className="p-3">Employee</th>
                      {weekDates.map((date) => (
                        <th key={date.toISOString()} className="p-3 border-l border-gray-100">
                          <span className="block text-xs font-medium text-gray-400">
                            {date.toLocaleDateString('en-US', { weekday: 'short' })}
                          </span>
                          <span>{date.getDate()}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-600">
                    {liveLoading ? (
                      <tr>
                        <td colSpan={8} className="p-6 text-center text-gray-400">Loading roster...</td>
                      </tr>
                    ) : !liveStatus || liveStatus.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="p-6 text-center text-gray-400">No employees registered.</td>
                      </tr>
                    ) : (
                      liveStatus.map((emp: any) => (
                        <tr key={emp.userId} className="hover:bg-purple-50/5">
                          <td className="p-3 font-semibold text-gray-800">{emp.name}</td>
                          {weekDates.map((date) => {
                            const shiftName = getShiftNameForEmployeeAndDate(emp.userId, date);
                            return (
                              <td key={date.toISOString()} className="p-3 border-l border-gray-100">
                                {shiftName !== '-' ? (
                                  <span className={`block px-2.5 py-1.5 rounded-lg text-xs font-bold text-center ${
                                    shiftName.includes('Morning') ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                                    shiftName.includes('Evening') ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' :
                                    'bg-violet-50 text-violet-700 border border-violet-200'
                                  }`}>
                                    {shiftName.split(' ')[0]}
                                  </span>
                                ) : (
                                  <span className="block text-center text-gray-300 font-medium">-</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. Shift Swap Requests */}
          {activeTab === 'requests' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 font-bold">
                    <th className="pb-3">Requester</th>
                    <th className="pb-3">Date</th>
                    <th className="pb-3">Current Shift</th>
                    <th className="pb-3">Target Shift / Swap</th>
                    <th className="pb-3">Justification</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-600">
                  {requestsLoading ? (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-gray-400">Loading swap requests...</td>
                    </tr>
                  ) : !shiftRequests || shiftRequests.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-gray-400">No shift requests submitted.</td>
                    </tr>
                  ) : (
                    shiftRequests.map((req: any) => (
                      <tr key={req._id} className="hover:bg-purple-50/10">
                        <td className="py-4 font-semibold text-gray-800">{req.employeeName}</td>
                        <td className="py-4 font-medium">{new Date(req.requestedDate).toLocaleDateString()}</td>
                        <td className="py-4 text-xs font-semibold">
                          {req.currentShiftId ? req.currentShiftId.name : 'General'}
                        </td>
                        <td className="py-4">
                          <div className="flex items-center space-x-1.5 text-xs font-semibold">
                            <span className="text-gray-800">{req.requestedShiftId?.name}</span>
                            {req.swapEmployeeName && (
                              <span className="text-gray-400 text-[10px] bg-gray-100 px-1.5 py-0.5 rounded">
                                Swap: {req.swapEmployeeName}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 max-w-[200px] truncate">{req.reason}</td>
                        <td className="py-4 capitalize font-semibold">
                          <span className={`px-2 py-0.5 rounded-full text-xs ${
                            req.status === 'pending' ? 'bg-yellow-50 text-yellow-600 border border-yellow-200' :
                            req.status === 'approved' ? 'bg-green-50 text-green-600 border border-green-200' :
                            'bg-red-50 text-red-600 border border-red-200'
                          }`}>
                            {req.status}
                          </span>
                        </td>
                        <td className="py-4 text-right">
                          {req.status === 'pending' ? (
                            <button
                              onClick={() => { setSelectedRequest(req); setActionModalOpen(true); }}
                              className="px-3 py-1 bg-brand text-white text-xs font-bold rounded-lg hover:bg-brand-dark transition-all"
                            >
                              Review
                            </button>
                          ) : (
                            <span className="text-xs text-gray-400 font-semibold">Processed</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* 4. Daily Attendance Audits */}
          {activeTab === 'attendance' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 font-bold">
                    <th className="pb-3">Employee</th>
                    <th className="pb-3">Punch In</th>
                    <th className="pb-3">Punch Out</th>
                    <th className="pb-3">Total Working Hours</th>
                    <th className="pb-3">Anomalies / Leaving Reason</th>
                    <th className="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-600">
                  {analyticsLoading ? (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-gray-400">Loading daily attendance records...</td>
                    </tr>
                  ) : !analytics?.todayAttendance || analytics.todayAttendance.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-gray-400">No attendance clock-ins recorded for today.</td>
                    </tr>
                  ) : (
                    analytics.todayAttendance.map((att: any) => (
                      <tr key={att._id} className="hover:bg-purple-50/10">
                        <td className="py-4 font-semibold text-gray-800">
                          {att.userId?.email || 'Employee'}
                        </td>
                        <td className="py-4 text-xs font-medium text-gray-500">
                          {new Date(att.punchIn).toLocaleTimeString()}
                        </td>
                        <td className="py-4 text-xs font-medium text-gray-500">
                          {att.punchOut ? new Date(att.punchOut).toLocaleTimeString() : 'Active Session'}
                        </td>
                        <td className="py-4 font-bold text-gray-700">
                          {att.totalWorkingHours ? `${att.totalWorkingHours} hrs` : '-'}
                        </td>
                        <td className="py-4 text-xs max-w-xs font-medium">
                          {att.leftEarly ? (
                            <div className="text-red-500 flex items-center space-x-1">
                              <ShieldAlert size={14} />
                              <span className="truncate">Early Leave: "{att.leftEarlyReason}"</span>
                            </div>
                          ) : (
                            <span className="text-green-500">Regular shift progression</span>
                          )}
                        </td>
                        <td className="py-4 text-right">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                            att.status === 'shift_completed' ? 'bg-green-50 text-green-600 border border-green-200' :
                            att.status === 'left_early' ? 'bg-red-50 text-red-600 border border-red-200' :
                            'bg-blue-50 text-blue-600 border border-blue-200'
                          }`}>
                            {att.status.replace('_', ' ')}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* MODAL 1: Assign Shift */}
      {assignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 animate-fade-in p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-slide-up border border-gray-100">
            <div className="bg-brand p-5 text-white flex justify-between items-center">
              <h3 className="font-extrabold text-lg">Assign Shift Schedule</h3>
              <button onClick={() => setAssignModalOpen(false)} className="text-white hover:text-purple-200">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAssignShift} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Select Employee</label>
                <select
                  value={selectedEmployee}
                  onChange={(e) => setSelectedEmployee(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-brand"
                >
                  <option value="">-- Choose Employee --</option>
                  {allEmployeesDropdown.map((emp) => (
                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Select Work Shift</label>
                <select
                  value={selectedShift}
                  onChange={(e) => setSelectedShift(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-brand"
                >
                  <option value="">-- Choose Shift --</option>
                  {(shiftsList || []).map((s: any) => (
                    <option key={s._id} value={s._id}>{s.name} ({s.startTime} - {s.endTime})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Schedule Date</label>
                <input
                  type="date"
                  value={assignDate}
                  onChange={(e) => setAssignDate(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-brand"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setAssignModalOpen(false)}
                  className="px-4 py-2.5 border border-gray-200 text-gray-500 font-semibold rounded-xl text-sm hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assignMutation.isPending}
                  className="px-4 py-2.5 bg-brand text-white font-semibold rounded-xl text-sm shadow-md hover:bg-brand-dark transition-all"
                >
                  {assignMutation.isPending ? 'Saving...' : 'Confirm Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Action Swap Request */}
      {actionModalOpen && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 animate-fade-in p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-slide-up border border-gray-100">
            <div className="bg-brand p-5 text-white flex justify-between items-center">
              <h3 className="font-extrabold text-lg">Review Shift Swap Request</h3>
              <button onClick={() => setActionModalOpen(false)} className="text-white hover:text-purple-200">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2 bg-purple-50/50 p-4 rounded-xl border border-purple-100 text-sm">
                <p><span className="font-bold text-gray-500">Employee:</span> {selectedRequest.employeeName}</p>
                <p><span className="font-bold text-gray-500">Date:</span> {new Date(selectedRequest.requestedDate).toLocaleDateString()}</p>
                <p><span className="font-bold text-gray-500">Current Shift:</span> {selectedRequest.currentShiftId?.name || 'General'}</p>
                <p><span className="font-bold text-gray-500">Target Shift:</span> {selectedRequest.requestedShiftId?.name}</p>
                {selectedRequest.swapEmployeeName && (
                  <p><span className="font-bold text-gray-500">Swapping With:</span> {selectedRequest.swapEmployeeName}</p>
                )}
                <p><span className="font-bold text-gray-500">Reason:</span> "{selectedRequest.reason}"</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Response Message</label>
                <textarea
                  value={responseMsg}
                  onChange={(e) => setResponseMsg(e.target.value)}
                  placeholder="Provide feedback to employee..."
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-brand h-20 resize-none"
                />
              </div>

              <div className="pt-2 flex justify-between">
                <button
                  type="button"
                  onClick={() => handleActionRequest('rejected')}
                  disabled={requestActionMutation.isPending}
                  className="px-4 py-2 bg-red-600 text-white font-semibold rounded-xl text-sm shadow hover:bg-red-700 transition-all flex items-center space-x-1.5"
                >
                  <XCircle size={16} />
                  <span>Reject</span>
                </button>
                <div className="flex space-x-2">
                  <button
                    type="button"
                    onClick={() => setActionModalOpen(false)}
                    className="px-4 py-2 border border-gray-200 text-gray-500 font-semibold rounded-xl text-sm hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleActionRequest('approved')}
                    disabled={requestActionMutation.isPending}
                    className="px-4 py-2 bg-green-600 text-white font-semibold rounded-xl text-sm shadow hover:bg-green-700 transition-all flex items-center space-x-1.5"
                  >
                    <CheckCircle size={16} />
                    <span>Approve</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkforceRoster;
