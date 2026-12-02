import { ArrowRight, Calendar, Check, MapPin, Phone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DoctorAvatar } from '../components/DoctorAvatar';
import { DEPARTMENTS, DOCTORS } from '../data/hospitalData';
import { BookingInitialContext, Doctor, PageRoute } from '../types';

interface DepartmentsPageProps {
  initialDepartmentId?: string;
  onNavigate: (page: PageRoute) => void;
  onOpenBooking: (context?: BookingInitialContext) => void;
  onSelectDoctorProfile: (doctor: Doctor) => void;
}

export function DepartmentsPage({
  initialDepartmentId,
  onNavigate,
  onOpenBooking,
  onSelectDoctorProfile,
}: DepartmentsPageProps) {
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>(
    initialDepartmentId || 'all'
  );

  useEffect(() => {
    if (initialDepartmentId) {
      setSelectedDeptFilter(initialDepartmentId);
    }
  }, [initialDepartmentId]);

  const visibleDepartments =
    selectedDeptFilter === 'all'
      ? DEPARTMENTS
      : DEPARTMENTS.filter((dept) => dept.id === selectedDeptFilter);

  return (
    <div>
      {/* Header & Interactive Specialty Filter */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-medium text-teal-800">Clinical Departments</p>
            <h1 className="font-display text-[clamp(2rem,3.5vw,3rem)] font-bold leading-tight tracking-tight text-slate-900 text-balance">
              Multispeciality centers with dedicated physician teams
            </h1>
            <p className="text-base leading-relaxed text-slate-600">
              Each department at WeCare Hospitals houses specialized diagnostics, inpatient wings,
              and a dedicated roster of board-certified doctors available for direct scheduling.
            </p>
          </div>

          {/* Interactive Department Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter departments"
            className="mt-8 flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedDeptFilter === 'all'}
              onClick={() => setSelectedDeptFilter('all')}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedDeptFilter === 'all'
                  ? 'bg-teal-700 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              All Departments ({DEPARTMENTS.length})
            </button>
            {DEPARTMENTS.map((dept) => {
              const active = selectedDeptFilter === dept.id;
              return (
                <button
                  key={dept.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedDeptFilter(dept.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-teal-700 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {dept.shortName}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Department Dossiers + Multiple Doctors Roster */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-10">
        {visibleDepartments.map((dept) => {
          const deptDoctors = DOCTORS.filter((doc) => doc.departmentId === dept.id);
          return (
            <article
              key={dept.id}
              className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
            >
              {/* Department Header & Capabilities */}
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="font-mono-tabular font-semibold text-teal-800">
                      Department {dept.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {dept.floor}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-mono-tabular">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      {dept.phoneExt}
                    </span>
                  </div>

                  <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                    {dept.name}
                  </h2>

                  <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                    {dept.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium text-slate-700">
                    <span>{dept.annualVolume}</span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-teal-800">{dept.clinicalUnitNote}</span>
                  </div>
                </div>

                <div className="lg:col-span-5 flex flex-col justify-between rounded-lg bg-slate-50 p-5 border border-slate-200/80">
                  <div>
                    <h3 className="font-display text-xs font-semibold text-slate-900">
                      Core Procedures & Clinics
                    </h3>
                    <ul className="mt-3 space-y-2">
                      {dept.procedures.map((proc) => (
                        <li
                          key={proc}
                          className="flex items-start gap-2 text-sm text-slate-700"
                        >
                          <Check className="h-4 w-4 text-teal-700 mt-0.5 shrink-0" />
                          <span>{proc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenBooking({ departmentId: dept.id })}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-medium text-white hover:bg-teal-800 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      <span>Book in {dept.shortName}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('doctors')}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-teal-800 cursor-pointer whitespace-nowrap"
                    >
                      <span>All Doctors</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Multiple Doctors Roster in this Department */}
              <div className="mt-8 border-t border-slate-200 pt-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    {dept.shortName} Specialists ({deptDoctors.length} Physicians)
                  </h3>
                  <span className="text-xs text-slate-500">
                    Select a physician to view profile or schedule directly
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {deptDoctors.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300"
                    >
                      <div>
                        <div className="flex items-start gap-3">
                          <DoctorAvatar doctor={doc} variant="directory" className="h-12 w-12" />
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => onSelectDoctorProfile(doc)}
                              className="font-display text-sm font-semibold text-slate-900 hover:text-teal-800 text-left transition-colors cursor-pointer"
                            >
                              {doc.name}
                            </button>
                            <p className="text-xs text-slate-500">{doc.credentials}</p>
                            <p className="mt-0.5 text-xs font-medium text-teal-800 truncate">
                              {doc.role}
                            </p>
                          </div>
                        </div>

                        <p className="mt-3 text-xs leading-relaxed text-slate-600">
                          {doc.subSpecialty}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono-tabular">{doc.experienceYears} yrs exp</span>
                          <span aria-hidden="true">·</span>
                          <span>{doc.availableDays.join('/')}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">${doc.consultationFee}</span>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                        <button
                          type="button"
                          onClick={() => onSelectDoctorProfile(doc)}
                          className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                        >
                          View Bio
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenBooking({ departmentId: dept.id, doctorId: doc.id })
                          }
                          className="text-xs font-medium text-teal-800 hover:text-teal-950 cursor-pointer whitespace-nowrap"
                        >
                          Book Appointment →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
