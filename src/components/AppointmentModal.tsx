import { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, MapPin, User, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { DEPARTMENTS, DOCTORS } from '../data/hospitalData';
import {
  Appointment,
  BookingInitialContext,
  DayOfWeek,
  VisitType,
} from '../types';
import { AuthPanel } from './AuthPanel';
import { DoctorAvatar } from './DoctorAvatar';

interface AppointmentModalProps {
  isOpen: boolean;
  initialTab?: 'book' | 'manage';
  initialContext?: BookingInitialContext;
  appointments: Appointment[];
  onClose: () => void;
  onCreateAppointment: (
    payload: Omit<Appointment, 'id' | 'userId' | 'createdAt' | 'updatedAt' | 'status'>
  ) => Promise<Appointment>;
  onCancelAppointment: (appointmentId: string) => Promise<void>;
}

interface FormErrors {
  patientName?: string;
  patientPhone?: string;
  patientEmail?: string;
  date?: string;
  timeSlot?: string;
  submit?: string;
}

function getUpcomingAvailableDates(
  availableDays: DayOfWeek[]
): { iso: string; label: string; dayShort: string }[] {
  const results: { iso: string; label: string; dayShort: string }[] = [];
  const today = new Date();
  for (let offset = 1; offset <= 21 && results.length < 8; offset++) {
    const candidate = new Date(today);
    candidate.setDate(today.getDate() + offset);
    const dayIndex = candidate.getDay();
    if (dayIndex === 0) continue;
    const weekdayName: DayOfWeek =
      dayIndex === 1
        ? 'Mon'
        : dayIndex === 2
        ? 'Tue'
        : dayIndex === 3
        ? 'Wed'
        : dayIndex === 4
        ? 'Thu'
        : dayIndex === 5
        ? 'Fri'
        : 'Sat';
    if (availableDays.includes(weekdayName)) {
      const iso = candidate.toISOString().split('T')[0];
      const label = candidate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      results.push({ iso, label, dayShort: weekdayName });
    }
  }
  return results;
}

export function AppointmentModal({
  isOpen,
  initialTab = 'book',
  initialContext,
  appointments,
  onClose,
  onCreateAppointment,
  onCancelAppointment,
}: AppointmentModalProps) {
  const { user, userProfile, isVerified, authReady } = useAuth();

  const [activeTab, setActiveTab] = useState<'book' | 'manage'>(initialTab);
  const [departmentId, setDepartmentId] = useState<string>(
    initialContext?.departmentId || DEPARTMENTS[0].id
  );
  const [doctorId, setDoctorId] = useState<string>(
    initialContext?.doctorId ||
      DOCTORS.find((d) => d.departmentId === (initialContext?.departmentId || DEPARTMENTS[0].id))
        ?.id ||
      DOCTORS[0].id
  );
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<string>(initialContext?.timeSlot || '');
  const [visitType, setVisitType] = useState<VisitType>('In-Person Consultation');
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientEmail, setPatientEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [confirmedVisit, setConfirmedVisit] = useState<Appointment | null>(null);
  const [cancelConfirmId, setCancelConfirmId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(initialTab);
    setConfirmedVisit(null);
    setErrors({});
    setCancelConfirmId(null);

    const targetDeptId = initialContext?.departmentId
      ? initialContext.departmentId
      : initialContext?.doctorId
      ? DOCTORS.find((d) => d.id === initialContext.doctorId)?.departmentId || DEPARTMENTS[0].id
      : DEPARTMENTS[0].id;

    setDepartmentId(targetDeptId);

    const deptDoctors = DOCTORS.filter((d) => d.departmentId === targetDeptId);
    const targetDoctor =
      (initialContext?.doctorId && deptDoctors.find((d) => d.id === initialContext.doctorId)) ||
      deptDoctors[0];

    if (targetDoctor) {
      setDoctorId(targetDoctor.id);
      const dates = getUpcomingAvailableDates(targetDoctor.availableDays);
      setSelectedDate(dates[0]?.iso || '');
      const defaultSlot =
        initialContext?.timeSlot && targetDoctor.slots.includes(initialContext.timeSlot)
          ? initialContext.timeSlot
          : targetDoctor.slots[0];
      setSelectedSlot(defaultSlot);
    }
  }, [isOpen, initialTab, initialContext]);

  // Pre-fill patient contact fields from signed-in Firebase profile
  useEffect(() => {
    if (!isOpen) return;
    if (userProfile || user) {
      setPatientName((prev) => prev || userProfile?.fullName || user?.displayName || '');
      setPatientPhone((prev) => prev || userProfile?.phone || '');
      setPatientEmail((prev) => prev || userProfile?.email || user?.email || '');
    }
  }, [isOpen, userProfile, user]);

  const departmentDoctors = useMemo(
    () => DOCTORS.filter((d) => d.departmentId === departmentId),
    [departmentId]
  );

  const selectedDoctor = useMemo(
    () => DOCTORS.find((d) => d.id === doctorId) || departmentDoctors[0],
    [doctorId, departmentDoctors]
  );

  const selectedDepartment = useMemo(
    () => DEPARTMENTS.find((d) => d.id === departmentId) || DEPARTMENTS[0],
    [departmentId]
  );

  const availableDates = useMemo(
    () => (selectedDoctor ? getUpcomingAvailableDates(selectedDoctor.availableDays) : []),
    [selectedDoctor]
  );

  const bookedSlotsForSelection = useMemo(() => {
    return new Set(
      appointments
        .filter(
          (appt) =>
            appt.status === 'Confirmed' &&
            appt.doctorId === selectedDoctor?.id &&
            appt.date === selectedDate
        )
        .map((appt) => appt.timeSlot)
    );
  }, [appointments, selectedDoctor, selectedDate]);

  const handleDepartmentChange = (newDeptId: string) => {
    setDepartmentId(newDeptId);
    const docs = DOCTORS.filter((d) => d.departmentId === newDeptId);
    const nextDoc = docs[0];
    if (nextDoc) {
      setDoctorId(nextDoc.id);
      const dates = getUpcomingAvailableDates(nextDoc.availableDays);
      setSelectedDate(dates[0]?.iso || '');
      setSelectedSlot(nextDoc.slots[0] || '');
    }
  };

  const handleDoctorChange = (newDocId: string) => {
    setDoctorId(newDocId);
    const nextDoc = DOCTORS.find((d) => d.id === newDocId);
    if (nextDoc) {
      const dates = getUpcomingAvailableDates(nextDoc.availableDays);
      setSelectedDate(dates[0]?.iso || '');
      setSelectedSlot(nextDoc.slots[0] || '');
    }
  };

  const validateForm = (): boolean => {
    const nextErrors: FormErrors = {};
    if (patientName.trim().length < 2) {
      nextErrors.patientName = 'Please enter the patient’s full name.';
    }
    const cleanDigits = patientPhone.replace(/\D/g, '');
    if (cleanDigits.length < 7) {
      nextErrors.patientPhone = 'Enter a valid contact phone number (at least 7 digits).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patientEmail.trim())) {
      nextErrors.patientEmail = 'Enter a valid email address for appointment confirmation.';
    }
    if (!selectedDate) {
      nextErrors.date = 'Select an available date.';
    }
    if (!selectedSlot || bookedSlotsForSelection.has(selectedSlot)) {
      nextErrors.timeSlot = 'Select an available consultation time slot.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoctor || !validateForm()) return;

    setSubmitting(true);
    setErrors({});
    try {
      const refNumber = Math.floor(1000 + Math.random() * 9000);
      const created = await onCreateAppointment({
        referenceCode: `WC-2026-${refNumber}`,
        departmentId: selectedDepartment.id,
        doctorId: selectedDoctor.id,
        date: selectedDate,
        timeSlot: selectedSlot,
        visitType,
        patientName: patientName.trim().slice(0, 100),
        patientPhone: patientPhone.trim().slice(0, 30),
        patientEmail: patientEmail.trim().slice(0, 150),
        notes: notes.trim().slice(0, 500),
      });
      setConfirmedVisit(created);
      setNotes('');
    } catch (err) {
      setErrors({
        submit:
          err instanceof Error
            ? err.message
            : 'Unable to save booking. Please verify your connection and try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const activeAppointmentsCount = appointments.filter((a) => a.status === 'Confirmed').length;
  const isAuthenticatedAndVerified = Boolean(user && isVerified);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="appointment-modal-title"
    >
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-4">
            <h2
              id="appointment-modal-title"
              className="font-display text-lg font-semibold text-slate-900"
            >
              Patient Appointments
            </h2>
            {isAuthenticatedAndVerified && (
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('book');
                    setConfirmedVisit(null);
                  }}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'book'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  New Booking
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('manage')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'manage'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  My Visits ({activeAppointmentsCount})
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close appointment dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto px-6 py-6">
          {!authReady ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Checking patient session...
            </div>
          ) : !isAuthenticatedAndVerified ? (
            <AuthPanel
              purposeMessage="Sign in or create an account before booking so your consultation history and patient details are saved to your WeCare account."
            />
          ) : activeTab === 'manage' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-600">
                  Manage your confirmed outpatient consultations at WeCare Hospitals.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('book');
                    setConfirmedVisit(null);
                  }}
                  className="text-sm font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  + Schedule New Visit
                </button>
              </div>

              {appointments.length === 0 ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-6 py-12 text-center">
                  <p className="font-display text-base font-semibold text-slate-900">
                    No appointments scheduled yet
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Select a department and physician to book an in-person consultation.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('book')}
                    className="mt-4 inline-flex items-center justify-center rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 transition-colors cursor-pointer"
                  >
                    Book an Appointment
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-200 rounded-lg border border-slate-200">
                  {appointments.map((appt) => {
                    const dept = DEPARTMENTS.find((d) => d.id === appt.departmentId);
                    const doc = DOCTORS.find((d) => d.id === appt.doctorId);
                    const formattedDate = new Date(`${appt.date}T00:00:00`).toLocaleDateString(
                      'en-US',
                      { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }
                    );

                    return (
                      <div
                        key={appt.id}
                        className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-mono-tabular font-medium text-slate-900">
                              {appt.referenceCode}
                            </span>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span
                              className={
                                appt.status === 'Confirmed'
                                  ? 'font-medium text-teal-700'
                                  : 'font-medium text-slate-500'
                              }
                            >
                              {appt.status}
                            </span>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span className="text-slate-600">{appt.visitType}</span>
                          </div>
                          <p className="font-display text-base font-semibold text-slate-900">
                            {doc?.name}{' '}
                            <span className="font-normal text-slate-500">{doc?.credentials}</span>
                          </p>
                          <p className="text-sm text-slate-600">
                            {dept?.name} · {dept?.floor}
                          </p>
                          <p className="text-xs text-slate-600 font-mono-tabular">
                            {formattedDate} at {appt.timeSlot} · Patient: {appt.patientName}
                          </p>
                        </div>

                        {appt.status === 'Confirmed' && (
                          <div className="shrink-0">
                            {cancelConfirmId === appt.id ? (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={cancellingId === appt.id}
                                  onClick={async () => {
                                    setCancellingId(appt.id);
                                    try {
                                      await onCancelAppointment(appt.id);
                                      setCancelConfirmId(null);
                                    } finally {
                                      setCancellingId(null);
                                    }
                                  }}
                                  className="rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-800 disabled:opacity-60 cursor-pointer whitespace-nowrap"
                                >
                                  {cancellingId === appt.id ? 'Cancelling...' : 'Confirm Cancel'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setCancelConfirmId(null)}
                                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                                >
                                  Keep
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setCancelConfirmId(appt.id)}
                                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:border-rose-300 hover:text-rose-700 transition-colors cursor-pointer whitespace-nowrap"
                              >
                                Cancel Visit
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : confirmedVisit ? (
            <div className="space-y-6 py-4">
              <div className="flex items-start gap-4 rounded-xl border border-teal-200 bg-teal-50/50 p-5">
                <CheckCircle2 className="h-6 w-6 shrink-0 text-teal-700 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs font-medium text-teal-800">
                    Booking Confirmed · Reference{' '}
                    <span className="font-mono-tabular">{confirmedVisit.referenceCode}</span>
                  </p>
                  <h3 className="font-display text-xl font-semibold text-slate-900">
                    Your appointment at WeCare Hospitals is saved
                  </h3>
                  <p className="text-sm text-slate-600">
                    Please arrive 15 minutes before your consultation with a valid photo ID and any
                    prior diagnostic reports.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 p-5 sm:grid-cols-2 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Department & Wing</p>
                  <p className="mt-0.5 font-medium text-slate-900">{selectedDepartment.name}</p>
                  <p className="text-xs text-slate-600">{selectedDepartment.floor}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Attending Physician</p>
                  <p className="mt-0.5 font-medium text-slate-900">
                    {selectedDoctor?.name}, {selectedDoctor?.credentials}
                  </p>
                  <p className="text-xs text-slate-600">{selectedDoctor?.role}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Date & Time</p>
                  <p className="mt-0.5 font-medium font-mono-tabular text-slate-900">
                    {new Date(`${confirmedVisit.date}T00:00:00`).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}{' '}
                    · {confirmedVisit.timeSlot}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Patient</p>
                  <p className="mt-0.5 font-medium text-slate-900">{confirmedVisit.patientName}</p>
                  <p className="text-xs text-slate-600">{confirmedVisit.patientEmail}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('manage')}
                  className="text-sm font-medium text-teal-800 hover:text-teal-950 underline underline-offset-4 cursor-pointer"
                >
                  View All Scheduled Visits
                </button>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setConfirmedVisit(null)}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Book Another
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg bg-teal-700 px-5 py-2 text-sm font-medium text-white hover:bg-teal-800 cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              {/* Signed-in Patient Indicator */}
              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
                <span>
                  Booking as <strong className="text-slate-900">{user?.email}</strong>
                </span>
                <span className="text-teal-800 font-medium">Verified Account</span>
              </div>

              {/* Step 1: Department & Doctor Selection */}
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="booking-department"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    1. Select Medical Department
                  </label>
                  <select
                    id="booking-department"
                    value={departmentId}
                    onChange={(e) => handleDepartmentChange(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name} ({dept.floor})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <p className="block text-xs font-medium text-slate-700 mb-2">
                    2. Choose Specialist in {selectedDepartment.shortName} ({departmentDoctors.length}{' '}
                    Physicians Available)
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {departmentDoctors.map((doc) => {
                      const isSelected = doc.id === selectedDoctor?.id;
                      return (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => handleDoctorChange(doc.id)}
                          className={`flex items-start gap-3 rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                            isSelected
                              ? 'border-teal-700 bg-teal-50/60 ring-1 ring-teal-700'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <DoctorAvatar doctor={doc} variant="directory" className="h-10 w-10" />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {doc.name}
                            </p>
                            <p className="text-xs text-slate-600 truncate">{doc.credentials}</p>
                            <p className="mt-1 text-xs font-mono-tabular text-teal-800">
                              ${doc.consultationFee} · {doc.availableDays.join('/')}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Step 2: Date & Time Slot */}
              {selectedDoctor && (
                <div className="grid grid-cols-1 gap-5 border-t border-slate-200 pt-5 sm:grid-cols-2">
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-medium text-slate-700 mb-2">
                      <Calendar className="h-3.5 w-3.5 text-slate-500" />
                      <span>3. Select Consultation Date</span>
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {availableDates.slice(0, 6).map((d) => {
                        const active = selectedDate === d.iso;
                        return (
                          <button
                            key={d.iso}
                            type="button"
                            onClick={() => setSelectedDate(d.iso)}
                            className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                              active
                                ? 'border-teal-700 bg-teal-700 text-white font-medium'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                            }`}
                          >
                            <span className="block opacity-80">{d.dayShort}</span>
                            <span className="font-mono-tabular">{d.label}</span>
                          </button>
                        );
                      })}
                    </div>
                    {errors.date && <p className="mt-1.5 text-xs text-rose-700">{errors.date}</p>}
                  </div>

                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-medium text-slate-700 mb-2">
                      <Clock className="h-3.5 w-3.5 text-slate-500" />
                      <span>4. Available Time Slots</span>
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {selectedDoctor.slots.map((slot) => {
                        const isBooked = bookedSlotsForSelection.has(slot);
                        const active = selectedSlot === slot && !isBooked;
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={isBooked}
                            onClick={() => setSelectedSlot(slot)}
                            className={`rounded-lg border px-3 py-2.5 text-xs font-mono-tabular transition-colors ${
                              isBooked
                                ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                                : active
                                ? 'border-teal-700 bg-teal-700 text-white font-medium cursor-pointer'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 cursor-pointer'
                            }`}
                          >
                            {isBooked ? `${slot} · Booked` : slot}
                          </button>
                        );
                      })}
                    </div>
                    {errors.timeSlot && (
                      <p className="mt-1.5 text-xs text-rose-700">{errors.timeSlot}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Step 3: Patient Information */}
              <div className="space-y-4 border-t border-slate-200 pt-5">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                  <User className="h-3.5 w-3.5 text-slate-500" />
                  <span>5. Patient Contact Details</span>
                </p>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="patient-name"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Patient Full Name *
                    </label>
                    <input
                      id="patient-name"
                      type="text"
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      placeholder="e.g., Jordan Patel"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                    />
                    {errors.patientName && (
                      <p className="mt-1 text-xs text-rose-700">{errors.patientName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="patient-phone"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Phone Number *
                    </label>
                    <input
                      id="patient-phone"
                      type="tel"
                      value={patientPhone}
                      onChange={(e) => setPatientPhone(e.target.value)}
                      placeholder="(555) 234-5678"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                    />
                    {errors.patientPhone && (
                      <p className="mt-1 text-xs text-rose-700">{errors.patientPhone}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="patient-email"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Email Address *
                    </label>
                    <input
                      id="patient-email"
                      type="email"
                      value={patientEmail}
                      onChange={(e) => setPatientEmail(e.target.value)}
                      placeholder="jordan.patel@example.com"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                    />
                    {errors.patientEmail && (
                      <p className="mt-1 text-xs text-rose-700">{errors.patientEmail}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="visit-type"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Consultation Type
                    </label>
                    <select
                      id="visit-type"
                      value={visitType}
                      onChange={(e) => setVisitType(e.target.value as VisitType)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                    >
                      <option value="In-Person Consultation">In-Person Consultation</option>
                      <option value="Follow-Up Visit">Follow-Up Visit</option>
                      <option value="Second Opinion">Second Opinion</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="clinical-notes"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Reason for Visit / Symptoms (Optional)
                  </label>
                  <textarea
                    id="clinical-notes"
                    rows={2}
                    maxLength={500}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Briefly describe symptoms, referral notes, or diagnostic reports you are bringing."
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                  />
                </div>
              </div>

              {errors.submit && (
                <p className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-800">
                  {errors.submit}
                </p>
              )}

              <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>
                    {selectedDepartment.floor} · Consultation Fee{' '}
                    <span className="font-mono-tabular text-slate-700 font-medium">
                      ${selectedDoctor?.consultationFee}
                    </span>
                  </span>
                </div>

                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {submitting ? 'Confirming...' : 'Confirm Appointment'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
