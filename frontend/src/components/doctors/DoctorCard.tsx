import React, { memo } from 'react';
import { CalendarClock, MapPin, MessageSquareText, Phone, Star, Stethoscope, Users } from 'lucide-react';
import type { DoctorDirectoryItem } from './types';

interface DoctorCardProps {
  doctor: DoctorDirectoryItem;
  canManage: boolean;
  onViewProfile: (doctor: DoctorDirectoryItem) => void;
  onViewSchedule: (doctor: DoctorDirectoryItem) => void;
  onViewPatients: (doctor: DoctorDirectoryItem) => void;
  onEdit?: (doctor: DoctorDirectoryItem) => void;
  onDelete?: (doctor: DoctorDirectoryItem) => void;
}

const statusStyles: Record<string, { label: string; dot: string; pill: string }> = {
  available: {
    label: 'Available',
    dot: 'bg-emerald-500',
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  busy: {
    label: 'In Clinic',
    dot: 'bg-amber-500',
    pill: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  on_leave: {
    label: 'On Leave',
    dot: 'bg-slate-400',
    pill: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};

const fallbackStatus = {
  label: 'Available',
  dot: 'bg-emerald-500',
  pill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const DoctorCardComponent: React.FC<DoctorCardProps> = ({
  doctor,
  canManage,
  onViewProfile,
  onViewSchedule,
  onViewPatients,
  onEdit,
  onDelete,
}) => {
  const status = statusStyles[doctor.status ?? 'available'] ?? fallbackStatus;
  const departmentName = doctor.departmentId?.name ?? 'General Practice';
  const qualification = doctor.qualification ?? 'Consultant physician';
  const rating = doctor.averageRating ?? 4.5;
  const experienceYears = doctor.experienceYears ?? 0;
  const fee = typeof doctor.consultationFee === 'number' ? doctor.consultationFee : 0;

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/20 hover:shadow-lg">
      <div className="absolute inset-x-0 top-0 h-1 bg-brand" />
      <div className="flex items-start gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand text-xl font-bold text-white shadow-md shadow-brand/20">
          {doctor.name
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0])
            .join('')
            .toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="truncate text-lg font-semibold text-gray-900">{doctor.name}</h3>
              <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
                <Stethoscope className="h-4 w-4" />
                {qualification}
              </p>
            </div>
            <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${status.pill}`}>
              <span className={`h-2.5 w-2.5 rounded-full ${status.dot}`} />
              {status.label}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-gray-500">
            <span className="inline-flex items-center gap-1 rounded-full bg-gray-50 px-3 py-1">
              <MapPin className="h-4 w-4" />
              {departmentName}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-gray-50 px-3 py-1">
              <Phone className="h-4 w-4" />
              {doctor.tel}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-gray-50 px-3 py-1">
              <MessageSquareText className="h-4 w-4" />
              {doctor.userId?.email ?? 'No portal email'}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl bg-gray-50 p-3">
          <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-gray-500">Experience</div>
          <div className="mt-1 text-lg font-semibold text-gray-900">{experienceYears} yrs</div>
        </div>
        <div className="rounded-xl bg-gray-50 p-3">
          <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-gray-500">Fee</div>
          <div className="mt-1 text-lg font-semibold text-gray-900">LKR {fee.toLocaleString()}</div>
        </div>
        <div className="rounded-xl bg-gray-50 p-3">
          <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-gray-500">Patients</div>
          <div className="mt-1 text-lg font-semibold text-gray-900">{doctor.totalPatients ?? 0}</div>
        </div>
        <div className="rounded-xl bg-gray-50 p-3">
          <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-gray-500">Rating</div>
          <div className="mt-1 flex items-center gap-1 text-lg font-semibold text-gray-900">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            {rating.toFixed(1)}
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-gray-50 p-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">Consultations Today</p>
          <p className="mt-1 text-base font-semibold text-gray-900">{doctor.appointmentsToday ?? 0}</p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">Completed Cases</p>
          <p className="mt-1 text-base font-semibold text-gray-900">{doctor.completedConsultations ?? 0}</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onViewProfile(doctor)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-hover"
        >
          <Users className="h-4 w-4" />
          View Profile
        </button>
        <button
          type="button"
          onClick={() => onViewSchedule(doctor)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-brand/20 bg-brand/5 px-4 py-2.5 text-sm font-semibold text-brand transition hover:bg-brand/10"
        >
          <CalendarClock className="h-4 w-4" />
          View Schedule
        </button>
        <button
          type="button"
          onClick={() => onViewPatients(doctor)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
        >
          <MessageSquareText className="h-4 w-4" />
          View Patients
        </button>
      </div>

      {canManage && (
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => onEdit?.(doctor)}
            className="flex-1 rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => onDelete?.(doctor)}
            className="flex-1 rounded-xl border border-rose-200 px-4 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-50"
          >
            Delete
          </button>
        </div>
      )}
    </article>
  );
};

DoctorCardComponent.displayName = 'DoctorCard';

export const DoctorCard = memo(DoctorCardComponent);

export default DoctorCard;
