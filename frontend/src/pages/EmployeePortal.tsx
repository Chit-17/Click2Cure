import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api.js';
import { useAuth } from '../store/AuthContext.js';
import {
  Calendar,
  Clock,
  LogOut,
  LogIn,
  CheckCircle,
  FileText,
  AlertTriangle,
  RefreshCw,
  X,
  HelpCircle,
  Briefcase,
} from 'lucide-react';

export const EmployeePortal: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [availabilityStatus, setAvailabilityStatus] = useState('offline');
  const [justificationRequired, setJustificationRequired] = useState(false);
  const [earlyLeaveReason, setEarlyLeaveReason] = useState('');
  
  // Shift Request Form States
  const [reqDate, setReqDate] = useState('');
  const [targetShift, setTargetShift] = useState('');
  const [swapColleague, setSwapColleague] = useState('');
  const [reqReason, setReqReason] = useState('');
  const [requestModalOpen, setRequestModalOpen] = useState(false);

  // Set week dates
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
  const { data: myShifts, isLoading: shiftsLoading } = useQuery({
    queryKey: ['myShifts', startDateStr, endDateStr],
    queryFn: async () => {
      const res = await api.get(`/workforce/shifts/my-weekly?startDate=${startDateStr}&endDate=${endDateStr}`);
      return res.data.data;
    },
  });

  const { data: myAttendanceLogs, isLoading: logsLoading } = useQuery({
    queryKey: ['myAttendanceLogs'],
    queryFn: async () => {
      const res = await api.get('/workforce/attendance/my-logs');
      return res.data.data;
    },
  });

  const { data: myRequests, isLoading: requestsLoading } = useQuery({
    queryKey: ['myRequests'],
    queryFn: async () => {
      const res = await api.get('/workforce/shifts/my-requests');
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

  // Fetch colleague list (filtered by department of current user)
  const { data: liveStatus } = useQuery({
    queryKey: ['liveStatus'],
    queryFn: async () => {
      const res = await api.get('/workforce/availability/live');
      return res.data.data;
    },
    enabled: !!user,
  });

  // Find user's department from live statuses (as live statuses contains department mapping)
  const currentUserDetail = (liveStatus || []).find((e: any) => e.userId === user?.id);
  const userDeptId = currentUserDetail ? currentUserDetail.departmentId : null;

  // Filter colleagues in same department for swap dropdown
  const colleagues = (liveStatus || []).filter(
    (e: any) => e.userId !== user?.id && e.departmentId === userDeptId
  );

  // Sync state for local status selection
  useEffect(() => {
    if (currentUserDetail) {
      setAvailabilityStatus(currentUserDetail.status);
    }
  }, [currentUserDetail]);

  // Mutations
  const punchInMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post('/workforce/attendance/punch-in');
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myAttendanceLogs'] });
      queryClient.invalidateQueries({ queryKey: ['liveStatus'] });
      alert('Punched in successfully!');
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Failed to punch in');
    },
  });

  const punchOutMutation = useMutation({
    mutationFn: async (payload: { reason?: string }) => {
      const res = await api.post('/workforce/attendance/punch-out', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myAttendanceLogs'] });
      queryClient.invalidateQueries({ queryKey: ['liveStatus'] });
      setJustificationRequired(false);
      setEarlyLeaveReason('');
      alert('Punched out successfully!');
    },
    onError: (err: any) => {
      if (err.response?.status === 400 && err.response?.data?.message?.includes('early')) {
        setJustificationRequired(true);
      } else {
        alert(err.response?.data?.message || 'Failed to punch out');
      }
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async (status: string) => {
      const res = await api.put('/workforce/availability/status', { status });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['liveStatus'] });
      alert('Availability status updated.');
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Failed to update status');
    },
  });

  const requestMutation = useMutation({
    mutationFn: async (payload: any) => {
      const res = await api.post('/workforce/shifts/request', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myRequests'] });
      setRequestModalOpen(false);
      setReqDate('');
      setTargetShift('');
      setSwapColleague('');
      setReqReason('');
      alert('Shift request submitted successfully!');
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Failed to submit shift request');
    },
  });

  const handlePunchOut = () => {
    punchOutMutation.mutate({ reason: earlyLeaveReason });
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setAvailabilityStatus(val);
    updateStatusMutation.mutate(val);
  };

  const handleShiftRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqDate || !targetShift || !reqReason) {
      alert('Please fill out all mandatory fields');
      return;
    }
    // Find current shift for requested date if exists
    const matchingShift = (myShifts || []).find((s: any) => {
      const d = new Date(s.date).toISOString().split('T')[0];
      return d === reqDate;
    });
    const currentShiftId = matchingShift ? matchingShift.shiftId?._id : null;

    requestMutation.mutate({
      currentShiftId,
      requestedShiftId: targetShift,
      requestedDate: reqDate,
      swapUserId: swapColleague || null,
      reason: reqReason,
    });
  };

  const getActiveAttendanceToday = () => {
    const todayStr = new Date().toDateString();
    return (myAttendanceLogs || []).find(
      (log: any) => new Date(log.date).toDateString() === todayStr
    );
  };

  const todayAttendance = getActiveAttendanceToday();
  const isPunchedIn = todayAttendance && !todayAttendance.punchOut;
  const hasCompletedToday = todayAttendance && todayAttendance.punchOut;

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:justify-between md:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900">Employee Workspace Portal</h2>
          <p className="text-sm text-gray-500 mt-1">Manage shift calendars, submit swap requests, and log attendance details.</p>
        </div>
        
        {/* Availability dropdown status */}
        <div className="mt-4 md:mt-0 flex items-center space-x-3 bg-gray-50 p-2.5 rounded-xl border border-gray-200">
          <span className="text-xs font-bold text-gray-500 uppercase">My Status:</span>
          <select
            value={availabilityStatus}
            onChange={handleStatusChange}
            className="bg-white px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-bold text-gray-700 focus:outline-none focus:border-brand"
          >
            <option value="offline">Offline</option>
            <option value="online">Online / Available</option>
            <option value="busy">Busy / Engaged</option>
            <option value="on_break">On Break</option>
            <option value="in_consultation">In Consultation</option>
            <option value="in_surgery">In Surgery</option>
            <option value="on_leave">On Leave</option>
          </select>
        </div>
      </div>

      {/* Roster & Punch Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Clock Card */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between space-y-6">
          <div>
            <h3 className="font-extrabold text-gray-800 text-lg flex items-center space-x-2">
              <Clock className="text-brand h-5 w-5" />
              <span>Shift Attendance Punch</span>
            </h3>
            <p className="text-xs text-gray-400 mt-1">Register clock-in at start of work and clock-out when shift concludes.</p>
          </div>

          <div className="flex flex-col items-center justify-center py-6 bg-purple-50/20 border border-purple-50 rounded-2xl space-y-3">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Digital Punch Card</span>
            
            {hasCompletedToday ? (
              <div className="text-center space-y-1">
                <CheckCircle className="text-green-500 h-10 w-10 mx-auto" />
                <p className="text-sm font-bold text-green-600">Shift Completed Today</p>
                <p className="text-xs text-gray-400">Punched out at {new Date(todayAttendance.punchOut).toLocaleTimeString()}</p>
              </div>
            ) : isPunchedIn ? (
              <div className="text-center space-y-1">
                <div className="h-4 w-4 bg-green-500 rounded-full animate-ping mx-auto mb-2"></div>
                <p className="text-sm font-bold text-gray-800">You are clocked in</p>
                <p className="text-xs text-gray-400">Punched in at {new Date(todayAttendance.punchIn).toLocaleTimeString()}</p>
              </div>
            ) : (
              <div className="text-center space-y-1">
                <p className="text-sm font-bold text-gray-500">Not Clocked In</p>
                <p className="text-xs text-gray-400">Ready to begin your work day</p>
              </div>
            )}
          </div>

          <div className="space-y-3">
            {justificationRequired && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-xl space-y-2">
                <div className="flex items-center space-x-1.5 text-red-700 text-xs font-bold">
                  <AlertTriangle size={16} />
                  <span>Early Punch Out Detected</span>
                </div>
                <p className="text-xs text-red-600">You are clocking out before your shift end time. Please specify a reason:</p>
                <textarea
                  value={earlyLeaveReason}
                  onChange={(e) => setEarlyLeaveReason(e.target.value)}
                  placeholder="Justify early leave (e.g. emergency, clinical assignment complete)..."
                  className="w-full px-3 py-1.5 bg-white border border-red-200 rounded-lg text-xs focus:outline-none focus:border-red-400 resize-none h-16"
                />
              </div>
            )}

            {!hasCompletedToday && (
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => punchInMutation.mutate()}
                  disabled={isPunchedIn || punchInMutation.isPending}
                  className="flex items-center justify-center space-x-1.5 py-3 bg-green-600 text-white font-bold rounded-xl text-sm shadow hover:bg-green-700 transition-all disabled:opacity-50"
                >
                  <LogIn size={16} />
                  <span>Punch In</span>
                </button>
                <button
                  onClick={handlePunchOut}
                  disabled={!isPunchedIn || punchOutMutation.isPending}
                  className="flex items-center justify-center space-x-1.5 py-3 bg-red-600 text-white font-bold rounded-xl text-sm shadow hover:bg-red-700 transition-all disabled:opacity-50"
                >
                  <LogOut size={16} />
                  <span>Punch Out</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Middle/Right Columns: Weekly Shift Schedule Calendar */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-extrabold text-gray-800 text-lg flex items-center space-x-2">
              <Calendar className="text-brand h-5 w-5" />
              <span>My Allocated Work Shifts</span>
            </h3>
            <button
              onClick={() => setRequestModalOpen(true)}
              className="px-3.5 py-2 bg-brand/10 text-brand font-bold rounded-xl text-xs hover:bg-brand/20 transition-all"
            >
              Request Swap / Change
            </button>
          </div>

          <div className="grid grid-cols-7 gap-2 flex-1">
            {weekDates.map((date) => {
              const dateStr = date.toISOString().split('T')[0];
              const match = (myShifts || []).find((s: any) => {
                const sDateStr = new Date(s.date).toISOString().split('T')[0];
                return sDateStr === dateStr;
              });

              return (
                <div
                  key={date.toISOString()}
                  className={`p-3 border rounded-xl flex flex-col justify-between h-32 ${
                    new Date().toDateString() === date.toDateString()
                      ? 'border-brand bg-purple-50/10 shadow-sm'
                      : 'border-gray-100'
                  }`}
                >
                  <div>
                    <span className="block text-[10px] font-bold text-gray-400 uppercase">
                      {date.toLocaleDateString('en-US', { weekday: 'short' })}
                    </span>
                    <span className="text-lg font-extrabold text-gray-700">{date.getDate()}</span>
                  </div>
                  
                  {match ? (
                    <div className="bg-purple-50 p-1.5 rounded-lg border border-purple-100 text-center">
                      <span className="block text-[9px] font-extrabold text-brand truncate">
                        {match.shiftId?.name.split(' ')[0]}
                      </span>
                      <span className="block text-[8px] text-gray-400 mt-0.5">
                        {match.shiftId?.startTime} - {match.shiftId?.endTime}
                      </span>
                    </div>
                  ) : (
                    <div className="text-center py-2 text-[10px] text-gray-300 font-bold">OFF</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Swap & Change Requests History & Attendance Audits */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Past Shift Requests */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="font-extrabold text-gray-800 text-lg flex items-center space-x-2 mb-6">
            <FileText className="text-brand h-5 w-5" />
            <span>My Shift Swap Requests</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 font-bold">
                  <th className="pb-2">Req. Date</th>
                  <th className="pb-2">Target Shift</th>
                  <th className="pb-2">Reason</th>
                  <th className="pb-2">Swap Colleague</th>
                  <th className="pb-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-600 font-medium">
                {requestsLoading ? (
                  <tr>
                    <td colSpan={5} className="py-4 text-center text-gray-400">Loading requests...</td>
                  </tr>
                ) : !myRequests || myRequests.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-4 text-center text-gray-400">No shift requests submitted yet.</td>
                  </tr>
                ) : (
                  myRequests.map((req: any) => (
                    <tr key={req._id}>
                      <td className="py-3 font-semibold">{new Date(req.requestedDate).toLocaleDateString()}</td>
                      <td className="py-3">{req.requestedShiftId?.name}</td>
                      <td className="py-3 max-w-[150px] truncate">{req.reason}</td>
                      <td className="py-3">{req.swapUserId?.email || 'None'}</td>
                      <td className="py-3 text-right">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                          req.status === 'pending' ? 'bg-yellow-50 text-yellow-600' :
                          req.status === 'approved' ? 'bg-green-50 text-green-600' :
                          'bg-red-50 text-red-600'
                        }`}>
                          {req.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Past Attendance Logs */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="font-extrabold text-gray-800 text-lg flex items-center space-x-2 mb-6">
            <Clock className="text-brand h-5 w-5" />
            <span>My Attendance Audit Logs</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 font-bold">
                  <th className="pb-2">Date</th>
                  <th className="pb-2">Punch In</th>
                  <th className="pb-2">Punch Out</th>
                  <th className="pb-2">Total Hours</th>
                  <th className="pb-2 text-right">Anomalies</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-600 font-medium">
                {logsLoading ? (
                  <tr>
                    <td colSpan={5} className="py-4 text-center text-gray-400">Loading audit logs...</td>
                  </tr>
                ) : !myAttendanceLogs || myAttendanceLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-4 text-center text-gray-400">No attendance history available.</td>
                  </tr>
                ) : (
                  myAttendanceLogs.map((log: any) => (
                    <tr key={log._id}>
                      <td className="py-3 font-semibold">{new Date(log.date).toLocaleDateString()}</td>
                      <td className="py-3">{new Date(log.punchIn).toLocaleTimeString()}</td>
                      <td className="py-3">{log.punchOut ? new Date(log.punchOut).toLocaleTimeString() : 'Active'}</td>
                      <td className="py-3 font-bold">{log.totalWorkingHours ? `${log.totalWorkingHours} hrs` : '-'}</td>
                      <td className="py-3 text-right">
                        {log.leftEarly ? (
                          <span className="text-red-500 font-semibold" title={log.leftEarlyReason}>Left Early</span>
                        ) : (
                          <span className="text-green-500 font-semibold">Normal</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Shift Swap/Change Request Modal */}
      {requestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 animate-fade-in p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-slide-up border border-gray-100">
            <div className="bg-brand p-5 text-white flex justify-between items-center">
              <h3 className="font-extrabold text-lg">Request Shift Swap / Change</h3>
              <button onClick={() => setRequestModalOpen(false)} className="text-white hover:text-purple-200">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleShiftRequest} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Select Shift Date</label>
                <input
                  type="date"
                  value={reqDate}
                  onChange={(e) => setReqDate(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-brand"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Preferred Target Shift</label>
                <select
                  value={targetShift}
                  onChange={(e) => setTargetShift(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-brand"
                  required
                >
                  <option value="">-- Choose Shift --</option>
                  {(shiftsList || []).map((s: any) => (
                    <option key={s._id} value={s._id}>{s.name} ({s.startTime} - {s.endTime})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Swap Colleague (Optional)</label>
                <select
                  value={swapColleague}
                  onChange={(e) => setSwapColleague(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-brand"
                >
                  <option value="">-- Select Colleague (Same Dept) --</option>
                  {colleagues.map((col: any) => (
                    <option key={col.userId} value={col.userId}>{col.name} ({col.role})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Reason for Request</label>
                <textarea
                  value={reqReason}
                  onChange={(e) => setReqReason(e.target.value)}
                  placeholder="Explain why shift change is required..."
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-brand h-20 resize-none"
                  required
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setRequestModalOpen(false)}
                  className="px-4 py-2.5 border border-gray-200 text-gray-500 font-semibold rounded-xl text-sm hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={requestMutation.isPending}
                  className="px-4 py-2.5 bg-brand text-white font-semibold rounded-xl text-sm shadow-md hover:bg-brand-dark transition-all"
                >
                  {requestMutation.isPending ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeePortal;
