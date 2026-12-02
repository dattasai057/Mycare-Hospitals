import { Calendar, GraduationCap, Languages, X } from 'lucide-react';
import { DEPARTMENTS } from '../data/hospitalData';
import { Doctor } from '../types';
import { DoctorAvatar } from './DoctorAvatar';

interface DoctorProfileModalProps {
  doctor: Doctor | null;
  onClose: () => void;
  onBookWithDoctor: (doctor: Doctor, timeSlot?: string) => void;
}

export function DoctorProfileModal({
  doctor,
  onClose,
  onBookWithDoctor,
}: DoctorProfileModalProps) {
  if (!doctor) return null;

  const department = DEPARTMENTS.find((d) => d.id === doctor.departmentId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="doctor-profile-title"
    >
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close physician profile"
          className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-start pr-8">
          <DoctorAvatar
            doctor={doctor}
            variant="directory"
            className="h-24 w-24 rounded-xl"
          />
          <div className="space-y-1">
            <p className="text-xs font-medium text-teal-800">{department?.name}</p>
            <h2
              id="doctor-profile-title"
              className="font-display text-2xl font-bold tracking-tight text-slate-900"
            >
              {doctor.name}{' '}
              <span className="text-base font-medium text-slate-500">{doctor.credentials}</span>
            </h2>
            <p className="text-sm font-medium text-slate-700">{doctor.role}</p>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-500">
              <span className="font-mono-tabular">{doctor.experienceYears} years experience</span>
              <span aria-hidden="true">·</span>
              <span>{department?.floor}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">${doctor.consultationFee} consultation</span>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-5 border-t border-slate-200 pt-5">
          <div>
            <h3 className="text-xs font-semibold text-slate-900">Clinical Focus</h3>
            <p className="mt-1 text-sm text-slate-700">{doctor.subSpecialty}</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{doctor.bio}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
            <div className="flex items-start gap-2.5">
              <GraduationCap className="h-4 w-4 text-teal-700 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-medium text-slate-500">Education & Training</p>
                <p className="mt-0.5 text-slate-800">{doctor.education}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Languages className="h-4 w-4 text-teal-700 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-medium text-slate-500">Languages Spoken</p>
                <p className="mt-0.5 text-slate-800">{doctor.languages.join(', ')}</p>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between mb-2.5">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                <Calendar className="h-3.5 w-3.5 text-slate-500" />
                <span>Clinic Days: {doctor.availableDays.join(' · ')}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {doctor.slots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => onBookWithDoctor(doctor, slot)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-mono-tabular text-slate-700 hover:border-teal-700 hover:text-teal-800 transition-colors cursor-pointer"
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-200 pt-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => onBookWithDoctor(doctor)}
            className="rounded-lg bg-teal-700 px-5 py-2 text-sm font-medium text-white hover:bg-teal-800 transition-colors cursor-pointer"
          >
            Book with {doctor.name}
          </button>
        </div>
      </div>
    </div>
  );
}
