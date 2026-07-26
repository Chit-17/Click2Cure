import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api.js';
import { ClipboardList, Terminal, Activity, Calendar } from 'lucide-react';

interface AuditLogData {
  _id: string;
  userId?: { email: string; role: string };
  action: string;
  module: string;
  details: string;
  ipAddress: string;
  timestamp: string;
}

export const AdminAuditLogs: React.FC = () => {
  const { data: logs, isLoading } = useQuery({
    queryKey: ['auditLogs'],
    queryFn: async () => {
      const res = await api.get('/hms/audit-logs');
      return res.data.data;
    },
  });

  return (
    <div className="space-y-6 text-left">
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900 flex items-center space-x-2">
          <ClipboardList className="text-brand h-7 w-7" />
          <span>Audit Logs & Activity Tracking</span>
        </h2>
        <p className="text-sm text-gray-500 mt-1">Review operational actions, permission status updates, and security logs in real-time.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="py-20 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-t-2 border-brand border-solid mx-auto"></div>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-purple-50/50 border-b border-gray-200 text-xs font-bold text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-4">Timestamp</th>
                <th className="px-6 py-4">Actor (Role)</th>
                <th className="px-6 py-4">Action</th>
                <th className="px-6 py-4">Module</th>
                <th className="px-6 py-4">Details</th>
                <th className="px-6 py-4">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
              {!logs || logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-gray-400 font-medium">No activity audit logs registered.</td>
                </tr>
              ) : (
                logs.map((log: AuditLogData) => (
                  <tr key={log._id} className="hover:bg-purple-50/10 transition">
                    <td className="px-6 py-4 text-xs text-gray-500 flex items-center space-x-1">
                      <Calendar size={13} />
                      <span>{new Date(log.timestamp).toLocaleString()}</span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-gray-800">
                      {log.userId ? (
                        <span>
                          {log.userId.email}{' '}
                          <span className="text-[10px] bg-brand/10 text-brand px-1.5 py-0.5 rounded font-bold uppercase ml-1">
                            {log.userId.role}
                          </span>
                        </span>
                      ) : (
                        <span className="text-gray-400">Anonymous</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center space-x-1 text-xs font-bold text-gray-900 bg-gray-100 px-2 py-0.5 rounded">
                        <Terminal size={12} />
                        <span>{log.action}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold text-primary flex items-center space-x-1">
                        <Activity size={12} />
                        <span>{log.module}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-600 font-medium">{log.details}</td>
                    <td className="px-6 py-4 font-mono text-xs text-gray-500">{log.ipAddress}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminAuditLogs;
