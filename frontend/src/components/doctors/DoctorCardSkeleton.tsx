import React, { memo } from 'react';

export const DoctorCardSkeleton: React.FC = memo(() => {
  return (
    <div className="overflow-hidden rounded-3xl border border-white/40 bg-white/75 p-5 shadow-[0_10px_40px_rgba(15,23,42,0.08)] backdrop-blur-md dark:border-slate-700/60 dark:bg-slate-900/70">
      <div className="animate-pulse space-y-5">
        <div className="flex items-start gap-4">
          <div className="h-16 w-16 rounded-2xl bg-slate-200 dark:bg-slate-700" />
          <div className="flex-1 space-y-3">
            <div className="h-4 w-3/5 rounded-full bg-slate-200 dark:bg-slate-700" />
            <div className="h-3 w-1/2 rounded-full bg-slate-200 dark:bg-slate-700" />
            <div className="h-3 w-2/3 rounded-full bg-slate-200 dark:bg-slate-700" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="h-14 rounded-2xl bg-slate-200 dark:bg-slate-700" />
          <div className="h-14 rounded-2xl bg-slate-200 dark:bg-slate-700" />
          <div className="h-14 rounded-2xl bg-slate-200 dark:bg-slate-700" />
          <div className="h-14 rounded-2xl bg-slate-200 dark:bg-slate-700" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 flex-1 rounded-full bg-slate-200 dark:bg-slate-700" />
          <div className="h-9 flex-1 rounded-full bg-slate-200 dark:bg-slate-700" />
          <div className="h-9 flex-1 rounded-full bg-slate-200 dark:bg-slate-700" />
        </div>
      </div>
    </div>
  );
});

DoctorCardSkeleton.displayName = 'DoctorCardSkeleton';

export default DoctorCardSkeleton;
