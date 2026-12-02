import { ArrowRight, Calendar, Clock, Phone, ShieldCheck } from 'lucide-react';
import { DoctorAvatar } from '../components/DoctorAvatar';
import {
  DEPARTMENTS,
  DOCTORS,
  HOSPITAL_ASSETS,
  HOSPITAL_INFO,
  HOSPITAL_METRICS,
  PATIENT_STORIES,
} from '../data/hospitalData';
import { BookingInitialContext, Doctor, PageRoute } from '../types';

interface HomePageProps {
  onNavigate: (page: PageRoute, departmentId?: string) => void;
  onOpenBooking: (context?: BookingInitialContext) => void;
  onSelectDoctorProfile: (doctor: Doctor) => void;
}

export function HomePage({
  onNavigate,
  onOpenBooking,
  onSelectDoctorProfile,
}: HomePageProps) {
  const featuredChairs = DOCTORS.filter((doc) => doc.isChair && doc.image);

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy Column */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div className="space-y-6">
                <p className="text-xs font-medium text-teal-800">
                  Brookside Health District · 24/7 Emergency & Trauma Care
                </p>

                <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.08] tracking-tight text-slate-900 text-balance">
                  Coordinated multispeciality care, built around recovery.
                </h1>

                <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                  WeCare Hospitals brings six specialized clinical centers and eighteen
                  board-certified consultants together under one roof—delivering rapid
                  diagnostics, minimally invasive surgery, and unhurried outpatient care.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => onOpenBooking()}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Calendar className="h-4 w-4" />
                    <span>Book Appointment</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('departments')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Explore Departments</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Quiet Direct Emergency Contact Line */}
              <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-slate-200 pt-6 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-teal-700 shrink-0" />
                  <span>
                    24/7 Emergency:{' '}
                    <span className="font-mono-tabular font-medium text-slate-900">
                      {HOSPITAL_INFO.emergencyPhone}
                    </span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-teal-700 shrink-0" />
                  <span>Same-week specialist consultations available</span>
                </div>
              </div>
            </div>

            {/* Right Architectural Media Column */}
            <div className="lg:col-span-6">
              <div className="relative h-72 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:h-96 lg:h-full lg:min-h-[420px]">
                <img
                  src={HOSPITAL_ASSETS.heroAtrium}
                  alt="WeCare Hospitals sunlit glass atrium and limestone medical pavilion entrance"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div
                  className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-6 text-white"
                >
                  <p className="font-display text-sm font-semibold">
                    WeCare Main Medical Pavilion
                  </p>
                  <p className="mt-0.5 text-xs text-slate-200">
                    {HOSPITAL_INFO.address} · JCI Accredited Facility
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Institutional Proof Strip */}
          <div className="mt-12 grid grid-cols-1 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/70 sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
            {HOSPITAL_METRICS.map((metric) => (
              <div key={metric.label} className="p-5 sm:p-6">
                <p className="font-display font-mono-tabular text-2xl font-bold tracking-tight text-slate-900">
                  {metric.value}
                </p>
                <p className="mt-1 text-sm font-medium text-slate-800">{metric.label}</p>
                <p className="mt-0.5 text-xs text-slate-500">{metric.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Multispeciality Departments Overview */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium text-teal-800">Centers of Excellence</p>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
              Six specialized departments, staffed by multidisciplinary teams
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('departments')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-800 hover:text-teal-950 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View all departments & procedures</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {DEPARTMENTS.map((dept) => {
            const deptDoctors = DOCTORS.filter((d) => d.departmentId === dept.id);
            return (
              <div
                key={dept.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono-tabular font-medium text-teal-800">
                      {dept.code}. {dept.shortName}
                    </span>
                    <span>{dept.floor}</span>
                  </div>

                  <h3 className="mt-3 font-display text-lg font-semibold text-slate-900">
                    {dept.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {dept.tagline}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">
                      {deptDoctors.length} Senior Doctors
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{dept.clinicalUnitNote}</span>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => onNavigate('departments', dept.id)}
                    className="text-xs font-medium text-slate-700 hover:text-teal-800 cursor-pointer whitespace-nowrap"
                  >
                    See {deptDoctors.length} Doctors
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenBooking({ departmentId: dept.id })}
                    className="text-xs font-medium text-teal-800 hover:text-teal-950 cursor-pointer whitespace-nowrap"
                  >
                    Book Consultation →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Department Chairs */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-medium text-teal-800">Clinical Leadership</p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
                Department chairs leading patient care
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('doctors')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-800 hover:text-teal-950 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Browse all 18 physicians</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredChairs.map((doc) => {
              const dept = DEPARTMENTS.find((d) => d.id === doc.departmentId);
              return (
                <article
                  key={doc.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <button
                    type="button"
                    onClick={() => onSelectDoctorProfile(doc)}
                    className="block w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                  >
                    <DoctorAvatar doctor={doc} variant="portrait" className="aspect-[3/4] w-full" />
                  </button>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="text-xs font-medium text-teal-800">{dept?.shortName}</p>
                      <button
                        type="button"
                        onClick={() => onSelectDoctorProfile(doc)}
                        className="mt-1 text-left font-display text-base font-semibold text-slate-900 hover:text-teal-800 transition-colors cursor-pointer"
                      >
                        {doc.name}
                      </button>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {doc.credentials} · {doc.experienceYears} yrs experience
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600 line-clamp-2">
                        {doc.subSpecialty}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => onSelectDoctorProfile(doc)}
                        className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                      >
                        Profile
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenBooking({ departmentId: doc.departmentId, doctorId: doc.id })
                        }
                        className="text-xs font-medium text-teal-800 hover:text-teal-950 cursor-pointer whitespace-nowrap"
                      >
                        Book Visit →
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Verified Patient Outcomes & Fast Appointment Entry */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-7">
            <div className="space-y-2">
              <p className="text-xs font-medium text-teal-800">Patient Outcomes</p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
                Measured clinical clarity from diagnosis through discharge
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {PATIENT_STORIES.map((story) => (
                <blockquote
                  key={story.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
                >
                  <div>
                    <p className="text-xs font-medium text-slate-500">{story.context}</p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-700">
                      “{story.quote}”
                    </p>
                  </div>
                  <footer className="mt-5 border-t border-slate-100 pt-4">
                    <p className="text-sm font-semibold text-slate-900">{story.patientName}</p>
                    <p className="mt-0.5 text-xs text-teal-800">{story.outcomeMetric}</p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-5">
            <div className="flex items-center gap-2 text-xs font-medium text-teal-800">
              <ShieldCheck className="h-4 w-4" />
              <span>Direct Specialist Scheduling</span>
            </div>
            <h3 className="mt-3 font-display text-xl font-bold text-slate-900">
              Schedule an in-person consultation
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Choose your department, compare physician schedules, and reserve an available time
              slot with instant confirmation.
            </p>

            <div className="mt-6 space-y-2.5 border-t border-slate-100 pt-5">
              <p className="text-xs font-medium text-slate-500">Quick-start by department</p>
              <div className="grid grid-cols-2 gap-2">
                {DEPARTMENTS.map((dept) => (
                  <button
                    key={dept.id}
                    type="button"
                    onClick={() => onOpenBooking({ departmentId: dept.id })}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-left text-xs font-medium text-slate-700 hover:border-teal-700 hover:text-teal-800 transition-colors cursor-pointer truncate"
                  >
                    {dept.shortName}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenBooking()}
              className="mt-6 w-full rounded-lg bg-teal-700 px-5 py-3 text-sm font-medium text-white hover:bg-teal-800 transition-colors cursor-pointer"
            >
              Open Appointment Scheduler
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
