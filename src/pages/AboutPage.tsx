import { ArrowRight, Building2, CheckCircle2, Clock, PhoneCall } from 'lucide-react';
import { DOCTORS, HOSPITAL_ASSETS, HOSPITAL_INFO, HOSPITAL_METRICS } from '../data/hospitalData';
import { BookingInitialContext, PageRoute } from '../types';

interface AboutPageProps {
  onNavigate: (page: PageRoute) => void;
  onOpenBooking: (context?: BookingInitialContext) => void;
}

const CLINICAL_PILLARS = [
  {
    code: '01',
    title: 'Multidisciplinary Case Conferences',
    description:
      'Complex cardiac, neurological, and oncological cases are evaluated weekly across surgical, diagnostic, and rehabilitation teams so every care plan reflects shared specialist judgment.',
  },
  {
    code: '02',
    title: 'Precision Diagnostics Under One Roof',
    description:
      'High-resolution 3T MRI, dual-source cardiac CT, and rapid clinical pathology operate adjacent to outpatient wings—reducing wait times between consultation and diagnosis.',
  },
  {
    code: '03',
    title: 'Transparent, Unhurried Recovery',
    description:
      'Patients and families receive written discharge milestones, direct nurse-coordinator follow-up, and clear consultation fee structures prior to admission.',
  },
];

const FACILITY_SPECS = [
  { label: 'Inpatient Capacity', value: '350 Private & Step-Down Beds' },
  { label: 'Surgical Infrastructure', value: '14 Modular Operating & Hybrid Cath Suites' },
  { label: 'Critical Care Units', value: '48 Adult ICU & 28 Level-III NICU Beds' },
  { label: 'Diagnostic Imaging', value: '3T MRI, 256-Slice CT & Digital Mammography' },
  { label: 'Accreditations', value: 'JCI Accredited · ISO 9001 Clinical Quality' },
  { label: 'Emergency Readiness', value: '24/7 Level-1 Trauma & Acute Stroke Center' },
];

export function AboutPage({ onNavigate, onOpenBooking }: AboutPageProps) {
  return (
    <div>
      {/* About Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-medium text-teal-800">About WeCare Hospitals</p>
            <h1 className="font-display text-[clamp(2rem,3.5vw,3rem)] font-bold leading-tight tracking-tight text-slate-900 text-balance">
              Hospital medicine grounded in clinical rigor and human clarity.
            </h1>
            <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
              Founded to eliminate fragmented specialist referrals, WeCare Hospitals unites six
              advanced medical institutes within a single walkable campus in Brookside Health
              District.
            </p>
          </div>

          <div className="mt-10 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            <img
              src={HOSPITAL_ASSETS.aboutTeam}
              alt="WeCare Hospitals multidisciplinary physicians reviewing diagnostic brain imaging together"
              referrerPolicy="no-referrer"
              className="aspect-[16/9] w-full object-cover"
            />
          </div>

          {/* 4-Column Metric Summary */}
          <div className="mt-8 grid grid-cols-1 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/70 sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
            {HOSPITAL_METRICS.map((item) => (
              <div key={item.label} className="p-5">
                <p className="font-display font-mono-tabular text-xl font-bold text-slate-900">
                  {item.value}
                </p>
                <p className="mt-1 text-xs font-medium text-slate-700">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Clinical Pillars */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-teal-800">Our Approach</p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
            How our care teams collaborate across departments
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {CLINICAL_PILLARS.map((pillar) => (
            <div
              key={pillar.code}
              className="rounded-xl border border-slate-200 bg-white p-6 space-y-3"
            >
              <span className="font-mono-tabular text-xs font-medium text-teal-800">
                {pillar.code}. Clinical Standard
              </span>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                {pillar.title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">{pillar.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Infrastructure & Visiting Information */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-medium text-teal-800">Campus & Infrastructure</p>
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                  Facility capabilities and quality benchmarks
                </h2>
              </div>

              <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
                {FACILITY_SPECS.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex flex-col justify-between gap-1 px-5 py-4 sm:flex-row sm:items-center"
                  >
                    <span className="text-sm font-medium text-slate-600">{spec.label}</span>
                    <span className="text-sm font-semibold text-slate-900 font-mono-tabular">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 space-y-5">
                <div className="flex items-start gap-3">
                  <Building2 className="h-5 w-5 text-teal-700 mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      Main Medical Campus
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">{HOSPITAL_INFO.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-teal-700 mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      Visiting & Outpatient Hours
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">{HOSPITAL_INFO.visitingHours}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Outpatient specialist clinics operate Monday – Saturday, 08:30 AM – 05:00 PM.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <PhoneCall className="h-5 w-5 text-teal-700 mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      Direct Hospital Desks
                    </h3>
                    <p className="mt-1 text-sm font-mono-tabular text-slate-700">
                      Emergency: {HOSPITAL_INFO.emergencyPhone}
                    </p>
                    <p className="text-sm font-mono-tabular text-slate-700">
                      Scheduling: {HOSPITAL_INFO.appointmentsPhone}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-slate-200 pt-4">
                  <CheckCircle2 className="h-5 w-5 text-teal-700 mt-0.5 shrink-0" />
                  <p className="text-xs leading-relaxed text-slate-600">
                    All {DOCTORS.length} attending physicians hold active board certifications and
                    admitting privileges exclusively at WeCare Hospitals.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onOpenBooking()}
                  className="flex-1 rounded-lg bg-teal-700 px-5 py-3 text-sm font-medium text-white hover:bg-teal-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Book Appointment
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('doctors')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Meet Our Doctors</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
