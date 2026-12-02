import { Calendar, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DoctorAvatar } from '../components/DoctorAvatar';
import { DEPARTMENTS, DOCTORS } from '../data/hospitalData';
import { BookingInitialContext, DayOfWeek, Doctor } from '../types';

interface DoctorsPageProps {
  onOpenBooking: (context?: BookingInitialContext) => void;
  onSelectDoctorProfile: (doctor: Doctor) => void;
}

const DAYS: ('All' | DayOfWeek)[] = ['All', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function DoctorsPage({ onOpenBooking, onSelectDoctorProfile }: DoctorsPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [selectedDay, setSelectedDay] = useState<'All' | DayOfWeek>('All');

  const leadChairs = useMemo(() => DOCTORS.filter((d) => d.isChair && d.image), []);

  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DOCTORS.filter((doc) => {
      const deptMatch = selectedDepartment === 'all' || doc.departmentId === selectedDepartment;
      const dayMatch = selectedDay === 'All' || doc.availableDays.includes(selectedDay);
      const deptName =
        DEPARTMENTS.find((d) => d.id === doc.departmentId)?.name.toLowerCase() || '';
      const queryMatch =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.subSpecialty.toLowerCase().includes(q) ||
        doc.role.toLowerCase().includes(q) ||
        deptName.includes(q);
      return deptMatch && dayMatch && queryMatch;
    });
  }, [searchQuery, selectedDepartment, selectedDay]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || selectedDepartment !== 'all' || selectedDay !== 'All';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedDepartment('all');
    setSelectedDay('All');
  };

  return (
    <div>
      {/* Header */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-medium text-teal-800">Medical Staff Directory</p>
            <h1 className="font-display text-[clamp(2rem,3.5vw,3rem)] font-bold leading-tight tracking-tight text-slate-900 text-balance">
              Board-certified physicians across six clinical institutes
            </h1>
            <p className="text-base leading-relaxed text-slate-600">
              Explore all {DOCTORS.length} specialists at WeCare Hospitals. Filter by department or
              clinic day, inspect credentials, and select any consultation slot to book directly.
            </p>
          </div>

          {/* Lead Department Chairs Spotlight */}
          <div className="mt-10">
            <h2 className="font-display text-sm font-semibold text-slate-900 mb-4">
              Department Chairs
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {leadChairs.map((chair) => {
                const dept = DEPARTMENTS.find((d) => d.id === chair.departmentId);
                return (
                  <div
                    key={chair.id}
                    className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectDoctorProfile(chair)}
                      className="block w-full text-left cursor-pointer"
                    >
                      <DoctorAvatar
                        doctor={chair}
                        variant="portrait"
                        className="aspect-[3/4] w-full"
                      />
                    </button>
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-xs font-medium text-teal-800">{dept?.shortName}</p>
                        <button
                          type="button"
                          onClick={() => onSelectDoctorProfile(chair)}
                          className="mt-0.5 text-left font-display text-base font-semibold text-slate-900 hover:text-teal-800 cursor-pointer"
                        >
                          {chair.name}
                        </button>
                        <p className="text-xs text-slate-500">
                          {chair.credentials} · {chair.experienceYears} yrs exp
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenBooking({ departmentId: chair.departmentId, doctorId: chair.id })
                        }
                        className="mt-3 text-left text-xs font-medium text-teal-800 hover:text-teal-950 cursor-pointer"
                      >
                        Schedule with {chair.name.replace(/^Dr\.\s*/, 'Dr. ')} →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Search & Filter Directory */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Search Box */}
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search physician name, specialty, or condition..."
                aria-label="Search doctors"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Clinic Day Filter */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-medium text-slate-500">Clinic Day:</span>
              {DAYS.map((day) => {
                const active = selectedDay === day;
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-teal-700 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Department Segmented Filter */}
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setSelectedDepartment('all')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                selectedDepartment === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              All Departments ({DOCTORS.length})
            </button>
            {DEPARTMENTS.map((dept) => {
              const count = DOCTORS.filter((d) => d.departmentId === dept.id).length;
              const active = selectedDepartment === dept.id;
              return (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => setSelectedDepartment(dept.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {dept.shortName} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Count */}
        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm text-slate-600">
            Showing <span className="font-mono-tabular font-semibold text-slate-900">{filteredDoctors.length}</span>{' '}
            {filteredDoctors.length === 1 ? 'physician' : 'physicians'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-teal-800 hover:text-teal-950 underline underline-offset-4 cursor-pointer"
            >
              Reset all filters
            </button>
          )}
        </div>

        {/* Directory Grid */}
        {filteredDoctors.length === 0 ? (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
            <p className="font-display text-lg font-semibold text-slate-900">
              No physicians match those filters
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Try clearing your search terms or selecting a different clinic day.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex items-center justify-center rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 cursor-pointer"
            >
              Show All Physicians
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredDoctors.map((doc) => {
              const dept = DEPARTMENTS.find((d) => d.id === doc.departmentId);
              return (
                <article
                  key={doc.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
                >
                  <div>
                    <div className="flex items-start gap-3.5">
                      <DoctorAvatar doctor={doc} variant="directory" className="h-14 w-14" />
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-teal-800">{dept?.shortName}</p>
                        <button
                          type="button"
                          onClick={() => onSelectDoctorProfile(doc)}
                          className="font-display text-base font-semibold text-slate-900 hover:text-teal-800 text-left transition-colors cursor-pointer"
                        >
                          {doc.name}
                        </button>
                        <p className="text-xs text-slate-500">
                          {doc.credentials} · {doc.experienceYears} yrs experience
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 text-xs font-medium text-slate-800">{doc.role}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {doc.subSpecialty}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{doc.languages.join(', ')}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular font-medium text-slate-700">
                        ${doc.consultationFee}
                      </span>
                    </div>

                    {/* Direct Time Slot Picker */}
                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <p className="text-[11px] font-medium text-slate-500 mb-2">
                        Clinic Days ({doc.availableDays.join(' · ')}) — Quick Slot:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {doc.slots.slice(0, 3).map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() =>
                              onOpenBooking({
                                departmentId: doc.departmentId,
                                doctorId: doc.id,
                                timeSlot: slot,
                              })
                            }
                            className="rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-mono-tabular text-slate-700 hover:border-teal-700 hover:text-teal-800 transition-colors cursor-pointer"
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
                    <button
                      type="button"
                      onClick={() => onSelectDoctorProfile(doc)}
                      className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      View Credentials
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenBooking({ departmentId: doc.departmentId, doctorId: doc.id })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-teal-800 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      <span>Book Visit</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
