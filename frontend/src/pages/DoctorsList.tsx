// frontend/src/pages/DoctorsList.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, Filter, Plus, ShieldAlert, UserRound, X } from 'lucide-react';
import api from '../services/api.js';
import { useAuth } from '../store/AuthContext';
import DoctorCard from '../components/doctors/DoctorCard';
import DoctorCardSkeleton from '../components/doctors/DoctorCardSkeleton';
import DoctorFilters from '../components/doctors/DoctorFilters';
import type { DepartmentOption, DoctorDirectoryItem, SpecialtyOption } from '../components/doctors/types';

interface DoctorsResponse {
  success: boolean;
  count: number;
  data: DoctorDirectoryItem[];
  meta?: {
    totalCount?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
    departments?: DepartmentOption[];
  };
}

interface DoctorFormValues {
  name: string;
  email: string;
  nic: string;
  Tele: string;
  spec: number;
  password: string;
  qualification?: string;
  experienceYears?: number;
  consultationFee?: number;
  averageRating?: number;
  status?: 'available' | 'busy' | 'on_leave';
  departmentId?: string;
}

interface DoctorDetailState {
  doctor: DoctorDirectoryItem;
  section: 'profile' | 'schedule' | 'patients';
}

const PAGE_SIZE = 12;

const emptyFormValues: DoctorFormValues = {
  name: '',
  email: '',
  nic: '',
  Tele: '',
  spec: 1,
  password: '',
  qualification: '',
  experienceYears: undefined,
  consultationFee: undefined,
  averageRating: 4.5,
  status: 'available',
  departmentId: '',
};

const toNumberOrUndefined = (value: unknown): number | undefined => {
  if (value === '' || value === null || value === undefined) {
    return undefined;
  }

  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

export const DoctorsList: React.FC = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const canManage = user?.role === 'admin' || user?.role === 'superadmin';

  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<DoctorDirectoryItem | null>(null);
  const [detailState, setDetailState] = useState<DoctorDetailState | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { register, handleSubmit, reset } = useForm<DoctorFormValues>({
    defaultValues: emptyFormValues,
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearchTerm(searchInput.trim());
      setPage(1);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const doctorsQuery = useQuery<DoctorsResponse>({
    queryKey: ['doctors', searchTerm, departmentId, specialty, status, sortBy, sortOrder, page],
    queryFn: async () => {
      const params = new URLSearchParams();

      if (searchTerm) params.set('search', searchTerm);
      if (departmentId) params.set('departmentId', departmentId);
      if (specialty) params.set('specialty', specialty);
      if (status) params.set('status', status);
      params.set('sortBy', sortBy);
      params.set('sortOrder', sortOrder);
      params.set('page', String(page));
      params.set('limit', String(PAGE_SIZE));

      const response = await api.get(`/doctors?${params.toString()}`);
      return response.data;
    },
  });

  const specialtiesQuery = useQuery<SpecialtyOption[]>({
    queryKey: ['specialties'],
    queryFn: async () => {
      const response = await api.get('/doctors/specialties');
      return response.data.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (payload: DoctorFormValues) => {
      const response = await api.post('/doctors', payload);
      return response.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['doctors'] });
      setIsFormOpen(false);
      setEditingDoctor(null);
      setErrorMessage(null);
      reset(emptyFormValues);
    },
    onError: (error: unknown) => {
      const message = typeof error === 'object' && error && 'response' in error
        ? ((error as { response?: { data?: { message?: string } } }).response?.data?.message)
        : undefined;
      setErrorMessage(message || 'Failed to create doctor.');
    },
  });

  const editMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: DoctorFormValues }) => {
      const response = await api.put(`/doctors/${id}`, payload);
      return response.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['doctors'] });
      setIsFormOpen(false);
      setEditingDoctor(null);
      setErrorMessage(null);
      reset(emptyFormValues);
    },
    onError: (error: unknown) => {
      const message = typeof error === 'object' && error && 'response' in error
        ? ((error as { response?: { data?: { message?: string } } }).response?.data?.message)
        : undefined;
      setErrorMessage(message || 'Failed to update doctor.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/doctors/${id}`);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['doctors'] });
      setDetailState(null);
    },
  });

  const doctors = doctorsQuery.data?.data ?? [];
  const meta = doctorsQuery.data?.meta;
  const totalPages = meta?.totalPages ?? Math.max(1, Math.ceil((meta?.totalCount ?? doctors.length) / PAGE_SIZE));
  const departments = useMemo(() => meta?.departments ?? [], [meta?.departments]);

  const handleOpenAdd = () => {
    setErrorMessage(null);
    setEditingDoctor(null);
    reset(emptyFormValues);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (doctor: DoctorDirectoryItem) => {
    setErrorMessage(null);
    setEditingDoctor(doctor);
    reset({
      name: doctor.name,
      email: doctor.userId?.email ?? '',
      nic: doctor.nic,
      Tele: doctor.tel,
      spec: doctor.specialty,
      password: '',
      qualification: doctor.qualification ?? '',
      experienceYears: doctor.experienceYears,
      consultationFee: doctor.consultationFee,
      averageRating: doctor.averageRating ?? 4.5,
      status: doctor.status ?? 'available',
      departmentId: doctor.departmentId?._id ?? '',
    });
    setIsFormOpen(true);
  };

  const openDetail = (doctor: DoctorDirectoryItem, section: DoctorDetailState['section']) => {
    setDetailState({ doctor, section });
  };

  const handleDelete = (doctor: DoctorDirectoryItem) => {
    const confirmed = window.confirm(`Remove ${doctor.name}? This also deletes the linked user and appointments.`);
    if (!confirmed) {
      return;
    }

    deleteMutation.mutate(doctor._id);
  };

  const onSubmit = (values: DoctorFormValues) => {
    setErrorMessage(null);

    const payload: DoctorFormValues = {
      ...values,
      spec: Number(values.spec),
      experienceYears: toNumberOrUndefined(values.experienceYears),
      consultationFee: toNumberOrUndefined(values.consultationFee),
      averageRating: toNumberOrUndefined(values.averageRating) ?? 4.5,
      departmentId: values.departmentId || undefined,
      qualification: values.qualification?.trim() || undefined,
      status: values.status ?? 'available',
      password: values.password,
    };

    if (editingDoctor) {
      editMutation.mutate({ id: editingDoctor._id, payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setSearchTerm('');
    setDepartmentId('');
    setSpecialty('');
    setStatus('');
    setSortBy('name');
    setSortOrder('asc');
    setPage(1);
  };

  const isBusy = doctorsQuery.isLoading || doctorsQuery.isFetching;
  const isMutating = createMutation.isPending || editMutation.isPending || deleteMutation.isPending;
  const formActionLabel = editingDoctor ? 'Saving...' : 'Creating...';

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-brand">
              <UserRound className="h-3.5 w-3.5" />
              Doctors directory
            </span>
            <div>
              <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">Manage doctors</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-500 sm:text-base">
                Browse doctor profiles in a responsive card grid that follows the app’s existing visual system.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover hover:shadow-md"
          >
            <Plus size={18} />
            Add Doctor
          </button>
        </div>
      </section>

      <DoctorFilters
        search={searchInput}
        departmentId={departmentId}
        specialty={specialty}
        status={status}
        sortBy={sortBy}
        sortOrder={sortOrder}
        departments={departments}
        specialties={specialtiesQuery.data ?? []}
        onSearchChange={(value) => setSearchInput(value)}
        onDepartmentChange={(value) => {
          setDepartmentId(value);
          setPage(1);
        }}
        onSpecialtyChange={(value) => {
          setSpecialty(value);
          setPage(1);
        }}
        onStatusChange={(value) => {
          setStatus(value);
          setPage(1);
        }}
        onSortByChange={(value) => {
          setSortBy(value);
          setPage(1);
        }}
        onSortOrderChange={(value) => {
          setSortOrder(value);
          setPage(1);
        }}
        onReset={handleResetFilters}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white px-5 py-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-brand/10 px-3 py-1.5 text-sm font-medium text-brand">
            <CalendarDays className="h-4 w-4" />
            {meta?.totalCount ?? doctors.length} doctors
          </span>
          <p className="text-sm text-gray-500">{isBusy ? 'Refreshing results...' : `Showing page ${page} of ${totalPages}`}</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Filter className="h-4 w-4 text-brand" />
          {searchTerm ? `Search: ${searchTerm}` : 'All doctors'}
        </div>
      </div>

      {isBusy && doctors.length === 0 ? (
        <div className="grid gap-5 grid-cols-[repeat(auto-fit,minmax(18rem,1fr))]">
          {Array.from({ length: PAGE_SIZE }).map((_, index) => (
            <DoctorCardSkeleton key={index} />
          ))}
        </div>
      ) : doctors.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
          <p className="text-lg font-semibold text-gray-900">No doctors matched your filters.</p>
          <p className="mt-2 text-sm text-gray-500">Try clearing the filters or adding more doctors.</p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-6 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-hover"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-5 grid-cols-[repeat(auto-fit,minmax(18rem,1fr))]">
            {doctors.map((doctor) => (
              <DoctorCard
                key={doctor._id}
                doctor={doctor}
                canManage={canManage}
                onViewProfile={(item) => openDetail(item, 'profile')}
                onViewSchedule={(item) => openDetail(item, 'schedule')}
                onViewPatients={(item) => openDetail(item, 'patients')}
                onEdit={canManage ? handleOpenEdit : undefined}
                onDelete={canManage ? handleDelete : undefined}
              />
            ))}
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white px-5 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-500">
              Page {page} of {totalPages} {meta?.totalCount ? `· ${meta.totalCount} total records` : ''}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || isBusy}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages || isBusy}
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                className="rounded-xl bg-brand px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button type="button" aria-label="Close dialog" className="absolute inset-0 bg-slate-950/60" onClick={() => setIsFormOpen(false)} />
          <div className="relative z-10 w-full max-w-3xl overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">{editingDoctor ? 'Edit Doctor Profile' : 'Create Doctor Profile'}</h3>
                <p className="mt-1 text-sm text-gray-500">Populate identity, clinical metadata, and visibility status.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="max-h-[80vh] space-y-5 overflow-y-auto px-6 py-6">
              {errorMessage && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  <ShieldAlert size={16} />
                  {errorMessage}
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-sm font-medium text-gray-700">Doctor name</span>
                  <input
                    type="text"
                    required
                    {...register('name')}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand"
                    placeholder="Dr. Helena Pulse"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium text-gray-700">Portal email</span>
                  <input
                    type="email"
                    required
                    {...register('email')}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand"
                    placeholder="doctor@click2cure.com"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium text-gray-700">NIC</span>
                  <input
                    type="text"
                    required
                    {...register('nic')}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand"
                    placeholder="123456789V"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium text-gray-700">Telephone</span>
                  <input
                    type="tel"
                    required
                    {...register('Tele')}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand"
                    placeholder="0712345678"
                  />
                </label>

                <label className="space-y-2 md:col-span-2">
                  <span className="text-sm font-medium text-gray-700">Qualification</span>
                  <input
                    type="text"
                    {...register('qualification')}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand"
                    placeholder="MBBS, MD General Medicine"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium text-gray-700">Specialty</span>
                  <select
                    {...register('spec', { valueAsNumber: true })}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand"
                  >
                    {specialtiesQuery.data?.map((spec) => (
                      <option key={spec.id} value={spec.id}>
                        {spec.sname}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium text-gray-700">Department</span>
                  <select
                    {...register('departmentId')}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand"
                  >
                    <option value="">No department</option>
                    {departments.map((department) => (
                      <option key={department._id ?? department.name} value={department._id ?? department.name}>
                        {department.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium text-gray-700">Experience years</span>
                  <input
                    type="number"
                    min={0}
                    {...register('experienceYears', { setValueAs: (value) => toNumberOrUndefined(value) })}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand"
                    placeholder="10"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium text-gray-700">Consultation fee</span>
                  <input
                    type="number"
                    min={0}
                    {...register('consultationFee', { setValueAs: (value) => toNumberOrUndefined(value) })}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand"
                    placeholder="1500"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium text-gray-700">Average rating</span>
                  <input
                    type="number"
                    min={0}
                    max={5}
                    step={0.1}
                    {...register('averageRating', { setValueAs: (value) => toNumberOrUndefined(value) })}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand"
                    placeholder="4.8"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium text-gray-700">Status</span>
                  <select
                    {...register('status')}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand"
                  >
                    <option value="available">Available</option>
                    <option value="busy">In clinic</option>
                    <option value="on_leave">On leave</option>
                  </select>
                </label>

                <label className="space-y-2 md:col-span-2">
                  <span className="text-sm font-medium text-gray-700">
                    Password {editingDoctor ? <span className="text-gray-400">(leave blank to keep the current one)</span> : null}
                  </span>
                  <input
                    type="password"
                    required={!editingDoctor}
                    {...register('password')}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand"
                    placeholder="••••••••"
                  />
                </label>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isMutating}
                  className="rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isMutating ? formActionLabel : editingDoctor ? 'Save changes' : 'Create doctor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {detailState && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close doctor details"
            className="absolute inset-0 bg-slate-950/60"
            onClick={() => setDetailState(null)}
          />
          <div className="relative z-10 w-full max-w-4xl overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl">
            <div className="border-b border-gray-100 px-6 py-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand">Doctor profile</p>
                  <h3 className="mt-2 text-2xl font-bold text-gray-900">{detailState.doctor.name}</h3>
                  <p className="mt-1 text-sm text-gray-500">{detailState.doctor.qualification ?? 'Consultant physician'}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailState(null)}
                  className="rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {(['profile', 'schedule', 'patients'] as const).map((section) => (
                  <button
                    key={section}
                    type="button"
                    onClick={() => setDetailState((current) => (current ? { ...current, section } : current))}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                      detailState.section === section
                        ? 'bg-brand text-white'
                        : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {section === 'profile' ? 'Profile' : section === 'schedule' ? 'Schedule' : 'Patients'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-6 px-6 py-6 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="space-y-4 rounded-2xl border border-gray-100 bg-gray-50 p-5">
                {detailState.section === 'profile' && (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <InfoBox label="Department" value={detailState.doctor.departmentId?.name ?? 'General Practice'} />
                      <InfoBox label="Specialty ID" value={String(detailState.doctor.specialty)} />
                      <InfoBox label="Status" value={detailState.doctor.status ?? 'available'} />
                      <InfoBox label="Experience" value={`${detailState.doctor.experienceYears ?? 0} years`} />
                      <InfoBox label="Consultation fee" value={`LKR ${(detailState.doctor.consultationFee ?? 0).toLocaleString()}`} />
                      <InfoBox label="Rating" value={`${(detailState.doctor.averageRating ?? 4.5).toFixed(1)} / 5`} />
                    </div>
                    <div className="rounded-xl bg-white p-4 shadow-sm">
                      <p className="text-sm font-semibold text-gray-900">Contact details</p>
                      <div className="mt-3 space-y-2 text-sm text-gray-600">
                        <p>Email: {detailState.doctor.userId?.email ?? 'N/A'}</p>
                        <p>NIC: {detailState.doctor.nic}</p>
                        <p>Phone: {detailState.doctor.tel}</p>
                        <p>License: {detailState.doctor.licenseNumber ?? 'Not set'}</p>
                      </div>
                    </div>
                  </>
                )}

                {detailState.section === 'schedule' && (
                  <>
                    <div className="rounded-xl bg-white p-4 shadow-sm">
                      <p className="text-sm font-semibold text-gray-900">Schedule snapshot</p>
                      <p className="mt-2 text-sm text-gray-600">
                        Appointments today: {detailState.doctor.appointmentsToday ?? 0}
                      </p>
                      <p className="mt-1 text-sm text-gray-600">
                        Completed consultations: {detailState.doctor.completedConsultations ?? 0}
                      </p>
                    </div>
                    <div className="rounded-xl border border-dashed border-gray-200 bg-white p-4 text-sm text-gray-500">
                      Hook this tab to the schedule API when you want live day-by-day sessions, availability windows, and clinic slots.
                    </div>
                  </>
                )}

                {detailState.section === 'patients' && (
                  <>
                    <div className="rounded-xl bg-white p-4 shadow-sm">
                      <p className="text-sm font-semibold text-gray-900">Patient summary</p>
                      <p className="mt-2 text-sm text-gray-600">
                        Total patient interactions: {detailState.doctor.totalPatients ?? 0}
                      </p>
                      <p className="mt-1 text-sm text-gray-600">
                        Completed consultations: {detailState.doctor.completedConsultations ?? 0}
                      </p>
                    </div>
                    <div className="rounded-xl border border-dashed border-gray-200 bg-white p-4 text-sm text-gray-500">
                      This panel can later connect to a filtered patient list or EMR timeline for the selected doctor.
                    </div>
                  </>
                )}
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl bg-brand p-5 text-white shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/80">Snapshot</p>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-white/10 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-white/70">Today</p>
                      <p className="mt-2 text-2xl font-bold">{detailState.doctor.appointmentsToday ?? 0}</p>
                    </div>
                    <div className="rounded-xl bg-white/10 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-white/70">Rating</p>
                      <p className="mt-2 text-2xl font-bold">{(detailState.doctor.averageRating ?? 4.5).toFixed(1)}</p>
                    </div>
                    <div className="rounded-xl bg-white/10 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-white/70">Patients</p>
                      <p className="mt-2 text-2xl font-bold">{detailState.doctor.totalPatients ?? 0}</p>
                    </div>
                    <div className="rounded-xl bg-white/10 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-white/70">Fee</p>
                      <p className="mt-2 text-2xl font-bold">{(detailState.doctor.consultationFee ?? 0).toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                {canManage && (
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setIsFormOpen(true);
                        setEditingDoctor(detailState.doctor);
                        reset({
                          name: detailState.doctor.name,
                          email: detailState.doctor.userId?.email ?? '',
                          nic: detailState.doctor.nic,
                          Tele: detailState.doctor.tel,
                          spec: detailState.doctor.specialty,
                          password: '',
                          qualification: detailState.doctor.qualification ?? '',
                          experienceYears: detailState.doctor.experienceYears,
                          consultationFee: detailState.doctor.consultationFee,
                          averageRating: detailState.doctor.averageRating ?? 4.5,
                          status: detailState.doctor.status ?? 'available',
                          departmentId: detailState.doctor.departmentId?._id ?? '',
                        });
                        setDetailState(null);
                      }}
                      className="flex-1 rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-900"
                    >
                      Edit profile
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(detailState.doctor)}
                      className="flex-1 rounded-full border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
                    >
                      Delete profile
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface InfoBoxProps {
  label: string;
  value: string;
}

const InfoBox: React.FC<InfoBoxProps> = ({ label, value }) => {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-950">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">{label}</p>
      <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">{value}</p>
    </div>
  );
};

export default DoctorsList;
