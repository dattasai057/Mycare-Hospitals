import { useState } from 'react';
import { Doctor } from '../types';

interface DoctorAvatarProps {
  doctor: Doctor;
  variant?: 'portrait' | 'directory';
  className?: string;
}

function getInitials(name: string): string {
  const cleaned = name.replace(/^Dr\.\s*/i, '').trim();
  const parts = cleaned.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function DoctorAvatar({ doctor, variant = 'directory', className = '' }: DoctorAvatarProps) {
  const [imgError, setImgError] = useState(false);
  const initials = getInitials(doctor.name);

  if (doctor.image && !imgError && variant === 'portrait') {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={doctor.image}
          alt={`${doctor.name}, ${doctor.role}`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  if (doctor.image && !imgError && variant === 'directory') {
    return (
      <div className={`relative overflow-hidden rounded-lg bg-slate-100 shrink-0 ${className}`}>
        <img
          src={doctor.image}
          alt={`${doctor.name}, ${doctor.role}`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover object-top"
        />
      </div>
    );
  }

  // Clean clinical monogram fallback / architectural plate for directory doctors
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-lg bg-teal-950/[0.04] border border-slate-200 text-teal-800 shrink-0 ${className}`}
      aria-label={`${doctor.name} initials monogram`}
    >
      <svg
        className="absolute inset-0 h-full w-full text-teal-900/[0.04]"
        viewBox="0 0 80 80"
        fill="none"
        aria-hidden="true"
      >
        <path d="M40 16V64M16 40H64" stroke="currentColor" strokeWidth="6" />
      </svg>
      <span className="relative font-display text-base font-semibold tracking-tight text-teal-900">
        {initials}
      </span>
    </div>
  );
}
