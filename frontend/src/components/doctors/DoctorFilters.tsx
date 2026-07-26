import React from 'react';
import { Filter, Search } from 'lucide-react';
import type { DepartmentOption, SpecialtyOption, DoctorStatus } from './types';

interface DoctorFiltersProps {
  search: string;
  departmentId: string;
  specialty: string;
  status: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  departments: DepartmentOption[];
  specialties: SpecialtyOption[];
  onSearchChange: (value: string) => void;
  onDepartmentChange: (value: string) => void;
  onSpecialtyChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onSortByChange: (value: string) => void;
  onSortOrderChange: (value: 'asc' | 'desc') => void;
  onReset: () => void;
}

const statusOptions: Array<{ value: DoctorStatus | ''; label: string }> = [
  { value: '', label: 'All statuses' },
  { value: 'available', label: 'Available' },
  { value: 'busy', label: 'In clinic' },
  { value: 'on_leave', label: 'On leave' },
];

const sortOptions = [
  { value: 'name', label: 'Name' },
  { value: 'experienceYears', label: 'Experience' },
  { value: 'averageRating', label: 'Rating' },
  { value: 'consultationFee', label: 'Consultation fee' },
];

export const DoctorFilters: React.FC<DoctorFiltersProps> = ({
  search,
  departmentId,
  specialty,
  status,
  sortBy,
  sortOrder,
  departments,
  specialties,
  onSearchChange,
  onDepartmentChange,
  onSpecialtyChange,
  onStatusChange,
  onSortByChange,
  onSortOrderChange,
  onReset,
}) => {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
          <Filter className="h-4 w-4" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Filter doctors</h3>
          <p className="text-xs text-gray-500">Search, sort, and narrow the directory.</p>
        </div>
      </div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="grid flex-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          <label className="xl:col-span-2">
            <span className="mb-2 block text-sm font-medium text-gray-700">Search doctors</span>
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 focus-within:border-brand">
              <Search className="h-4 w-4 text-gray-400" />
              <input
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Search by name, NIC, phone, or qualification"
                className="w-full border-0 bg-transparent p-0 text-sm outline-none placeholder:text-gray-400 focus:ring-0"
              />
            </div>
          </label>

          <label>
            <span className="mb-2 block text-sm font-medium text-gray-700">Department</span>
            <select
              value={departmentId}
              onChange={(event) => onDepartmentChange(event.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand"
            >
              <option value="">All departments</option>
              {departments.map((department) => (
                <option key={department._id ?? department.name} value={department._id ?? department.name}>
                  {department.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="mb-2 block text-sm font-medium text-gray-700">Specialty</span>
            <select
              value={specialty}
              onChange={(event) => onSpecialtyChange(event.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand"
            >
              <option value="">All specialties</option>
              {specialties.map((item) => (
                <option key={item.id} value={String(item.id)}>
                  {item.sname}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="mb-2 block text-sm font-medium text-gray-700">Status</span>
            <select
              value={status}
              onChange={(event) => onStatusChange(event.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand"
            >
              {statusOptions.map((option) => (
                <option key={option.label} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-col gap-3 xl:min-w-90 xl:flex-row xl:items-end">
          <div className="flex-1">
            <span className="mb-2 block text-sm font-medium text-gray-700">Sort by</span>
            <div className="flex gap-2">
              <select
                value={sortBy}
                onChange={(event) => onSortByChange(event.target.value)}
                className="flex-1 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => onSortOrderChange(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 transition hover:border-brand hover:text-brand"
              >
                {sortOrder === 'asc' ? 'Ascending' : 'Descending'}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
          >
            <Filter className="h-4 w-4" />
            Reset filters
          </button>
        </div>
      </div>
    </section>
  );
};

export default DoctorFilters;
