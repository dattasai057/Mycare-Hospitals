import { DEPARTMENTS, HOSPITAL_INFO } from '../data/hospitalData';
import { PageRoute } from '../types';

interface FooterProps {
  onNavigate: (page: PageRoute, departmentId?: string) => void;
  onOpenBooking: () => void;
  onOpenAppointments: () => void;
  appointmentCount: number;
}

export function Footer({
  onNavigate,
  onOpenBooking,
  onOpenAppointments,
  appointmentCount,
}: FooterProps) {
  const handleNav = (page: PageRoute, departmentId?: string) => {
    onNavigate(page, departmentId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4 space-y-4">
            <p className="font-display text-lg font-bold tracking-tight text-slate-900">
              {HOSPITAL_INFO.name}
            </p>
            <p className="text-sm leading-relaxed text-slate-600 max-w-xs">
              Multispeciality clinical care combining evidence-based diagnostics, surgical precision,
              and coordinated inpatient recovery.
            </p>
            <div className="space-y-1.5 pt-2 text-sm text-slate-600">
              <p>{HOSPITAL_INFO.address}</p>
              <p className="font-mono-tabular text-xs text-slate-700">
                24/7 Emergency: {HOSPITAL_INFO.emergencyPhone}
              </p>
              <p className="font-mono-tabular text-xs text-slate-700">
                Appointments: {HOSPITAL_INFO.appointmentsPhone}
              </p>
            </div>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="font-display text-sm font-semibold text-slate-900">Hospital</h3>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('home')}
                  className="hover:text-teal-800 transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('about')}
                  className="hover:text-teal-800 transition-colors cursor-pointer"
                >
                  About WeCare
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('departments')}
                  className="hover:text-teal-800 transition-colors cursor-pointer"
                >
                  Departments
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('doctors')}
                  className="hover:text-teal-800 transition-colors cursor-pointer"
                >
                  Medical Directory
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('admin')}
                  className="hover:text-teal-800 transition-colors cursor-pointer"
                >
                  Admin Portal
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-display text-sm font-semibold text-slate-900">Centers of Care</h3>
            <ul className="space-y-2.5 text-sm text-slate-600">
              {DEPARTMENTS.map((dept) => (
                <li key={dept.id}>
                  <button
                    type="button"
                    onClick={() => handleNav('departments', dept.id)}
                    className="hover:text-teal-800 transition-colors text-left cursor-pointer"
                  >
                    {dept.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-display text-sm font-semibold text-slate-900">Patient Services</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {HOSPITAL_INFO.visitingHours}
            </p>
            <div className="flex flex-col items-start gap-2.5 pt-2">
              <button
                type="button"
                onClick={onOpenBooking}
                className="inline-flex items-center justify-center rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                Book Appointment
              </button>
              <button
                type="button"
                onClick={onOpenAppointments}
                className="text-sm font-medium text-teal-800 hover:text-teal-950 underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                My Scheduled Visits ({appointmentCount})
              </button>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} WeCare Hospitals. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>JCI Accredited Facility</span>
            <span aria-hidden="true">·</span>
            <span>Patient Privacy & HIPAA Notice</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
