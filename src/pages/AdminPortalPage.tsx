import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ADMIN_EMAIL, useAuth } from '../contexts/AuthContext';
import { DEPARTMENTS, DOCTORS } from '../data/hospitalData';
import { OperationType, db, handleFirestoreError } from '../firebase';
import { Appointment, AppointmentStatus, VisitType } from '../types';

interface AdminPortalPageProps {
  onExitAdmin: () => void;
  onAccessDeniedRedirect: () => void;
}

function formatTimestampIso(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function getDefaultDateIso(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
}

function mapAdminAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid administrator email or password.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method → Email/Password). Enable it there or use Google Sign-In below.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completion.';
    default:
      return err instanceof Error ? err.message : 'Unable to sign in.';
  }
}

export function AdminPortalPage({
  onExitAdmin,
  onAccessDeniedRedirect,
}: AdminPortalPageProps) {
  const {
    user,
    authReady,
    isVerified,
    isAdmin,
    signInWithEmail,
    signInWithGoogle,
    resendVerificationEmail,
    refreshVerificationStatus,
    signOut,
  } = useAuth();

  // Admin Login Form State
  const [loginEmail, setLoginEmail] = useState(ADMIN_EMAIL);
  const [loginPassword, setLoginPassword] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginInfo, setLoginInfo] = useState<string | null>(null);

  // Admin Bookings State
  const [allAppointments, setAllAppointments] = useState<Appointment[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | AppointmentStatus>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Add / Edit Modal State
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingAppt, setEditingAppt] = useState<Appointment | null>(null);
  const [formDepartmentId, setFormDepartmentId] = useState(DEPARTMENTS[0].id);
  const [formDoctorId, setFormDoctorId] = useState(DOCTORS[0].id);
  const [formDate, setFormDate] = useState(getDefaultDateIso());
  const [formTimeSlot, setFormTimeSlot] = useState(DOCTORS[0].slots[0]);
  const [formVisitType, setFormVisitType] = useState<VisitType>('In-Person Consultation');
  const [formStatus, setFormStatus] = useState<AppointmentStatus>('Confirmed');
  const [formPatientName, setFormPatientName] = useState('');
  const [formPatientPhone, setFormPatientPhone] = useState('');
  const [formPatientEmail, setFormPatientEmail] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSaving, setFormSaving] = useState(false);

  // Redirect any non-admin signed-in user back to home with Access Denied notice
  const isNonAdminSignedIn = Boolean(
    authReady && user && user.email?.toLowerCase() !== ADMIN_EMAIL
  );

  useEffect(() => {
    if (!isNonAdminSignedIn) return;
    const timer = window.setTimeout(() => {
      onAccessDeniedRedirect();
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [isNonAdminSignedIn, onAccessDeniedRedirect]);

  // Real-time all-appointments listener for verified Admin only
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setAllAppointments([]);
      setLoadingBookings(false);
      return;
    }

    setLoadingBookings(true);
    const unsubscribe = onSnapshot(
      collection(db, 'appointments'),
      (snapshot) => {
        const list: Appointment[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const rawStatus = data.status;
          const status: AppointmentStatus =
            rawStatus === 'Cancelled'
              ? 'Cancelled'
              : rawStatus === 'Completed'
              ? 'Completed'
              : 'Confirmed';

          return {
            id: docSnap.id,
            userId: String(data.userId || ''),
            referenceCode: String(data.referenceCode || ''),
            departmentId: String(data.departmentId || ''),
            doctorId: String(data.doctorId || ''),
            date: String(data.date || ''),
            timeSlot: String(data.timeSlot || ''),
            visitType: data.visitType,
            patientName: String(data.patientName || ''),
            patientPhone: String(data.patientPhone || ''),
            patientEmail: String(data.patientEmail || ''),
            notes: String(data.notes || ''),
            status,
            createdAt: formatTimestampIso(data.createdAt),
            updatedAt: formatTimestampIso(data.updatedAt),
          };
        });
        list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setAllAppointments(list);
        setLoadingBookings(false);
      },
      (error) => {
        setLoadingBookings(false);
        handleFirestoreError(error, OperationType.LIST, 'appointments');
      }
    );

    return () => unsubscribe();
  }, [authReady, isAdmin]);

  const metrics = useMemo(() => {
    const total = allAppointments.length;
    const confirmed = allAppointments.filter((a) => a.status === 'Confirmed').length;
    const completed = allAppointments.filter((a) => a.status === 'Completed').length;
    const cancelled = allAppointments.filter((a) => a.status === 'Cancelled').length;
    return { total, confirmed, completed, cancelled };
  }, [allAppointments]);

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allAppointments.filter((appt) => {
      const deptMatch = departmentFilter === 'all' || appt.departmentId === departmentFilter;
      const statusMatch = statusFilter === 'all' || appt.status === statusFilter;
      const docName = DOCTORS.find((d) => d.id === appt.doctorId)?.name.toLowerCase() || '';
      const deptName =
        DEPARTMENTS.find((d) => d.id === appt.departmentId)?.name.toLowerCase() || '';
      const searchMatch =
        !q ||
        appt.referenceCode.toLowerCase().includes(q) ||
        appt.patientName.toLowerCase().includes(q) ||
        appt.patientEmail.toLowerCase().includes(q) ||
        appt.patientPhone.toLowerCase().includes(q) ||
        docName.includes(q) ||
        deptName.includes(q);
      return deptMatch && statusMatch && searchMatch;
    });
  }, [allAppointments, searchQuery, departmentFilter, statusFilter]);

  const formDepartmentDoctors = useMemo(
    () => DOCTORS.filter((d) => d.departmentId === formDepartmentId),
    [formDepartmentId]
  );

  const formSelectedDoctor = useMemo(
    () => DOCTORS.find((d) => d.id === formDoctorId) || formDepartmentDoctors[0],
    [formDoctorId, formDepartmentDoctors]
  );

  const openCreateModal = () => {
    setEditingAppt(null);
    const firstDept = DEPARTMENTS[0].id;
    const firstDoc = DOCTORS.find((d) => d.departmentId === firstDept) || DOCTORS[0];
    setFormDepartmentId(firstDept);
    setFormDoctorId(firstDoc.id);
    setFormDate(getDefaultDateIso());
    setFormTimeSlot(firstDoc.slots[0]);
    setFormVisitType('In-Person Consultation');
    setFormStatus('Confirmed');
    setFormPatientName('');
    setFormPatientPhone('');
    setFormPatientEmail('');
    setFormNotes('');
    setFormError(null);
    setEditorOpen(true);
  };

  const openEditModal = (appt: Appointment) => {
    setEditingAppt(appt);
    setFormDepartmentId(appt.departmentId);
    setFormDoctorId(appt.doctorId);
    setFormDate(appt.date);
    setFormTimeSlot(appt.timeSlot);
    setFormVisitType(appt.visitType);
    setFormStatus(appt.status);
    setFormPatientName(appt.patientName);
    setFormPatientPhone(appt.patientPhone);
    setFormPatientEmail(appt.patientEmail);
    setFormNotes(appt.notes);
    setFormError(null);
    setEditorOpen(true);
  };

  const handleFormDepartmentChange = (deptId: string) => {
    setFormDepartmentId(deptId);
    const nextDoc = DOCTORS.find((d) => d.departmentId === deptId);
    if (nextDoc) {
      setFormDoctorId(nextDoc.id);
      setFormTimeSlot(nextDoc.slots[0] || '09:00 AM');
    }
  };

  const handleFormDoctorChange = (docId: string) => {
    setFormDoctorId(docId);
    const nextDoc = DOCTORS.find((d) => d.id === docId);
    if (nextDoc) {
      setFormTimeSlot(nextDoc.slots[0] || '09:00 AM');
    }
  };

  const handleQuickStatusChange = async (appt: Appointment, nextStatus: AppointmentStatus) => {
    if (!isAdmin || appt.status === nextStatus) return;
    setUpdatingId(appt.id);
    const path = `appointments/${appt.id}`;
    try {
      await updateDoc(doc(db, 'appointments', appt.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteAppointment = async (appointmentId: string) => {
    if (!isAdmin) return;
    setUpdatingId(appointmentId);
    const path = `appointments/${appointmentId}`;
    try {
      await deleteDoc(doc(db, 'appointments', appointmentId));
      setDeleteConfirmId(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveEditor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setFormError(null);

    if (formPatientName.trim().length < 2) {
      setFormError('Patient full name must be at least 2 characters.');
      return;
    }
    if (formPatientPhone.replace(/\D/g, '').length < 7) {
      setFormError('Enter a valid patient phone number (at least 7 digits).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formPatientEmail.trim())) {
      setFormError('Enter a valid patient email address.');
      return;
    }
    if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(formDate)) {
      setFormError('Select a valid date (YYYY-MM-DD).');
      return;
    }

    setFormSaving(true);
    try {
      if (editingAppt) {
        const path = `appointments/${editingAppt.id}`;
        try {
          await updateDoc(doc(db, 'appointments', editingAppt.id), {
            departmentId: formDepartmentId.slice(0, 40),
            doctorId: formDoctorId.slice(0, 64),
            date: formDate.slice(0, 10),
            timeSlot: formTimeSlot.slice(0, 20),
            visitType: formVisitType,
            patientName: formPatientName.trim().slice(0, 100),
            patientPhone: formPatientPhone.trim().slice(0, 30),
            patientEmail: formPatientEmail.trim().slice(0, 150),
            notes: formNotes.trim().slice(0, 500),
            status: formStatus,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      } else {
        const appointmentId = `appt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const path = `appointments/${appointmentId}`;
        const refNumber = Math.floor(1000 + Math.random() * 9000);
        try {
          await setDoc(doc(db, 'appointments', appointmentId), {
            userId: user.uid,
            referenceCode: `WC-2026-${refNumber}`,
            departmentId: formDepartmentId.slice(0, 40),
            doctorId: formDoctorId.slice(0, 64),
            date: formDate.slice(0, 10),
            timeSlot: formTimeSlot.slice(0, 20),
            visitType: formVisitType,
            patientName: formPatientName.trim().slice(0, 100),
            patientPhone: formPatientPhone.trim().slice(0, 30),
            patientEmail: formPatientEmail.trim().slice(0, 150),
            notes: formNotes.trim().slice(0, 500),
            status: formStatus,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      }
      setEditorOpen(false);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to save booking.');
    } finally {
      setFormSaving(false);
    }
  };

  // --- Gate 1: Auth Loading ---
  if (!authReady) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center text-sm text-slate-600">
        Verifying administrator session...
      </div>
    );
  }

  // --- Gate 2: Not Signed In or Email Unverified or Non-Admin Account ---
  if (!isAdmin) {
    const adminUnverified = Boolean(
      user && user.email?.toLowerCase() === ADMIN_EMAIL && !isVerified
    );

    const handleAdminEmailLogin = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoginError(null);
      setLoginInfo(null);

      if (loginEmail.trim().toLowerCase() !== ADMIN_EMAIL) {
        setLoginError(`Access Denied: Admin privileges required (${ADMIN_EMAIL} only).`);
        return;
      }
      if (loginPassword.length < 6) {
        setLoginError('Enter your administrator password.');
        return;
      }

      setLoginBusy(true);
      try {
        await signInWithEmail(loginEmail.trim(), loginPassword);
      } catch (err) {
        setLoginError(mapAdminAuthError(err));
      } finally {
        setLoginBusy(false);
      }
    };

    const handleAdminGoogleLogin = async () => {
      setLoginError(null);
      setLoginInfo(null);
      setLoginBusy(true);
      try {
        await signInWithGoogle();
      } catch (err) {
        setLoginError(mapAdminAuthError(err));
      } finally {
        setLoginBusy(false);
      }
    };

    return (
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-medium text-teal-800">
                <Lock className="h-4 w-4" />
                <span>WeCare Hospitals · Admin Panel</span>
              </div>
              <button
                type="button"
                onClick={onExitAdmin}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Exit Admin</span>
              </button>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              Administrator Login
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Sign in with the authorized administrator account ({ADMIN_EMAIL}) to view and manage
              all patient appointments.
            </p>
          </div>

          {isNonAdminSignedIn ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-rose-700" />
                <div>
                  <p className="font-semibold">Access Denied: Admin privileges required</p>
                  <p className="mt-1 leading-relaxed">
                    Signed in as <strong>{user?.email}</strong>. Redirecting back to the home
                    page...
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={onAccessDeniedRedirect}
                  className="inline-flex w-full items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Return to Home Page
                </button>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out & Switch Account</span>
                </button>
              </div>
            </div>
          ) : adminUnverified ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-teal-200 bg-teal-50/60 p-4 text-xs text-slate-700 space-y-1">
                <p className="font-semibold text-teal-900">Email Verification Required</p>
                <p>
                  Click the verification link sent to <strong>{user?.email}</strong>, or sign in via
                  Google for immediate verified access.
                </p>
              </div>
              {loginError && <p className="text-xs text-rose-700">{loginError}</p>}
              {loginInfo && <p className="text-xs text-teal-800">{loginInfo}</p>}
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  disabled={loginBusy}
                  onClick={async () => {
                    setLoginBusy(true);
                    try {
                      const verified = await refreshVerificationStatus();
                      if (!verified) {
                        setLoginInfo('Email is not verified yet. Please check your inbox.');
                      }
                    } finally {
                      setLoginBusy(false);
                    }
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>I’ve Verified — Refresh Access</span>
                </button>
                <button
                  type="button"
                  disabled={loginBusy}
                  onClick={async () => {
                    await resendVerificationEmail();
                    setLoginInfo(`Verification link sent to ${user?.email}.`);
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Resend Verification Email</span>
                </button>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="text-xs text-slate-500 hover:text-slate-800 underline underline-offset-4 cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {loginError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 leading-relaxed">
                  {loginError}
                </div>
              )}

              <form onSubmit={handleAdminEmailLogin} className="space-y-3.5" noValidate>
                <div>
                  <label htmlFor="admin-email" className="block text-xs font-medium text-slate-700 mb-1">
                    Administrator Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder={ADMIN_EMAIL}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                  />
                </div>
                <div>
                  <label htmlFor="admin-password" className="block text-xs font-medium text-slate-700 mb-1">
                    Password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter administrator password"
                    autoComplete="current-password"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loginBusy}
                  className="w-full rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {loginBusy ? 'Signing In...' : 'Sign In with Email & Password'}
                </button>
              </form>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-slate-200" />
                <span className="mx-3 shrink-0 text-xs text-slate-400">or</span>
                <div className="flex-grow border-t border-slate-200" />
              </div>

              <button
                type="button"
                disabled={loginBusy}
                onClick={handleAdminGoogleLogin}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <UserCheck className="h-4 w-4 text-teal-700" />
                <span>Sign In with Google ({ADMIN_EMAIL})</span>
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  // --- Gate 3: Authenticated Verified Admin Dashboard ---
  return (
    <div>
      {/* Header & Metrics */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p className="text-xs font-medium text-teal-800">
                Hospital Operations · Signed in as {user?.email}
              </p>
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Admin Dashboard
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                <span>Add New Booking</span>
              </button>
              <button
                type="button"
                onClick={onExitAdmin}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Exit Admin</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  onExitAdmin();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:border-rose-300 hover:text-rose-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/70 sm:grid-cols-4 sm:divide-y-0 sm:divide-x">
            <div className="p-5">
              <p className="font-display font-mono-tabular text-2xl font-bold text-slate-900">
                {metrics.total}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-600">Total Appointments</p>
            </div>
            <div className="p-5">
              <p className="font-display font-mono-tabular text-2xl font-bold text-teal-800">
                {metrics.confirmed}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-600">Confirmed Visits</p>
            </div>
            <div className="p-5">
              <p className="font-display font-mono-tabular text-2xl font-bold text-slate-900">
                {metrics.completed}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-600">Completed Consults</p>
            </div>
            <div className="p-5">
              <p className="font-display font-mono-tabular text-2xl font-bold text-rose-700">
                {metrics.cancelled}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-600">Cancelled Visits</p>
            </div>
          </div>
        </div>
      </section>

      {/* Filters & Bookings Table */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reference ID, patient, phone, or doctor..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Filter by department"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-teal-700 focus:outline-none"
            >
              <option value="all">All Departments</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.shortName}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(['all', 'Confirmed', 'Completed', 'Cancelled'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    statusFilter === status
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {status === 'all' ? 'All' : status}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loadingBookings ? (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500">
            Loading all patient bookings...
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center space-y-3">
            <p className="font-display text-base font-semibold text-slate-900">
              No appointments match your filters
            </p>
            <p className="text-sm text-slate-600">
              Add a new booking from the admin desk or adjust your search criteria.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add New Booking</span>
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                    <th className="px-4 py-3.5">Ref & Status</th>
                    <th className="px-4 py-3.5">Patient Contact</th>
                    <th className="px-4 py-3.5">Department & Doctor</th>
                    <th className="px-4 py-3.5">Schedule</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredAppointments.map((appt) => {
                    const dept = DEPARTMENTS.find((d) => d.id === appt.departmentId);
                    const docItem = DOCTORS.find((d) => d.id === appt.doctorId);
                    const isBusy = updatingId === appt.id;

                    return (
                      <tr key={appt.id} className="hover:bg-slate-50/60">
                        <td className="px-4 py-4 align-top">
                          <p className="font-mono-tabular text-xs font-semibold text-slate-900">
                            {appt.referenceCode}
                          </p>
                          <p
                            className={`mt-1 text-xs font-medium ${
                              appt.status === 'Confirmed'
                                ? 'text-teal-800'
                                : appt.status === 'Completed'
                                ? 'text-slate-700'
                                : 'text-rose-700'
                            }`}
                          >
                            {appt.status}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500">{appt.visitType}</p>
                        </td>

                        <td className="px-4 py-4 align-top">
                          <p className="font-medium text-slate-900">{appt.patientName}</p>
                          <p className="text-xs font-mono-tabular text-slate-600">
                            {appt.patientPhone}
                          </p>
                          <p className="text-xs text-slate-500">{appt.patientEmail}</p>
                          {appt.notes && (
                            <p className="mt-1 max-w-xs text-xs text-slate-500 truncate" title={appt.notes}>
                              Note: {appt.notes}
                            </p>
                          )}
                        </td>

                        <td className="px-4 py-4 align-top">
                          <p className="font-medium text-slate-900">
                            {docItem?.name || appt.doctorId}
                          </p>
                          <p className="text-xs text-teal-800">{dept?.shortName || appt.departmentId}</p>
                          <p className="text-xs text-slate-500">{dept?.floor}</p>
                        </td>

                        <td className="px-4 py-4 align-top font-mono-tabular text-xs text-slate-800">
                          <p className="font-medium">{appt.date}</p>
                          <p className="mt-0.5 text-slate-600">{appt.timeSlot}</p>
                        </td>

                        <td className="px-4 py-4 align-top text-right">
                          <div className="inline-flex flex-wrap items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(appt)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </button>

                            {appt.status === 'Confirmed' && (
                              <>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleQuickStatusChange(appt, 'Completed')}
                                  className="rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1.5 text-xs font-medium text-teal-800 hover:bg-teal-100 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                                >
                                  Complete
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleQuickStatusChange(appt, 'Cancelled')}
                                  className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                                >
                                  Cancel
                                </button>
                              </>
                            )}

                            {appt.status !== 'Confirmed' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleQuickStatusChange(appt, 'Confirmed')}
                                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                              >
                                Restore
                              </button>
                            )}

                            {deleteConfirmId === appt.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleDeleteAppointment(appt.id)}
                                  className="rounded-lg bg-rose-700 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-rose-800 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                                >
                                  {isBusy ? 'Deleting...' : 'Confirm Delete'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteConfirmId(null)}
                                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                                >
                                  Keep
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setDeleteConfirmId(appt.id)}
                                aria-label={`Delete appointment ${appt.referenceCode}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:border-rose-300 hover:text-rose-700 transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Delete</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Admin Add / Edit Booking Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-booking-editor-title"
        >
          <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h2
                id="admin-booking-editor-title"
                className="font-display text-lg font-semibold text-slate-900"
              >
                {editingAppt
                  ? `Edit Booking · ${editingAppt.referenceCode}`
                  : 'Create New Appointment (Admin Desk)'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="Close booking editor"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditor} className="mt-5 space-y-4" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="admin-dept" className="block text-xs font-medium text-slate-700 mb-1">
                    Department
                  </label>
                  <select
                    id="admin-dept"
                    value={formDepartmentId}
                    onChange={(e) => handleFormDepartmentChange(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="admin-doctor" className="block text-xs font-medium text-slate-700 mb-1">
                    Attending Physician
                  </label>
                  <select
                    id="admin-doctor"
                    value={formDoctorId}
                    onChange={(e) => handleFormDoctorChange(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                  >
                    {formDepartmentDoctors.map((docItem) => (
                      <option key={docItem.id} value={docItem.id}>
                        {docItem.name} ({docItem.credentials})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="admin-date" className="block text-xs font-medium text-slate-700 mb-1">
                    Date
                  </label>
                  <input
                    id="admin-date"
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-tabular text-slate-900 focus:border-teal-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="admin-slot" className="block text-xs font-medium text-slate-700 mb-1">
                    Time Slot
                  </label>
                  <select
                    id="admin-slot"
                    value={formTimeSlot}
                    onChange={(e) => setFormTimeSlot(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono-tabular text-slate-900 focus:border-teal-700 focus:outline-none"
                  >
                    {(formSelectedDoctor?.slots || ['09:00 AM', '11:00 AM', '02:00 PM']).map(
                      (slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label htmlFor="admin-visit-type" className="block text-xs font-medium text-slate-700 mb-1">
                    Visit Type
                  </label>
                  <select
                    id="admin-visit-type"
                    value={formVisitType}
                    onChange={(e) => setFormVisitType(e.target.value as VisitType)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                  >
                    <option value="In-Person Consultation">In-Person Consultation</option>
                    <option value="Follow-Up Visit">Follow-Up Visit</option>
                    <option value="Second Opinion">Second Opinion</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="admin-status" className="block text-xs font-medium text-slate-700 mb-1">
                    Appointment Status
                  </label>
                  <select
                    id="admin-status"
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as AppointmentStatus)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                  >
                    <option value="Confirmed">Confirmed</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="admin-patient-name" className="block text-xs font-medium text-slate-700 mb-1">
                    Patient Full Name *
                  </label>
                  <input
                    id="admin-patient-name"
                    type="text"
                    value={formPatientName}
                    onChange={(e) => setFormPatientName(e.target.value)}
                    placeholder="Patient full name"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="admin-patient-phone" className="block text-xs font-medium text-slate-700 mb-1">
                    Patient Phone *
                  </label>
                  <input
                    id="admin-patient-phone"
                    type="tel"
                    value={formPatientPhone}
                    onChange={(e) => setFormPatientPhone(e.target.value)}
                    placeholder="(555) 234-5678"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="admin-patient-email" className="block text-xs font-medium text-slate-700 mb-1">
                    Patient Email *
                  </label>
                  <input
                    id="admin-patient-email"
                    type="email"
                    value={formPatientEmail}
                    onChange={(e) => setFormPatientEmail(e.target.value)}
                    placeholder="patient@example.com"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="admin-notes" className="block text-xs font-medium text-slate-700 mb-1">
                    Clinical / Scheduling Notes
                  </label>
                  <textarea
                    id="admin-notes"
                    rows={2}
                    maxLength={500}
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    placeholder="Walk-in desk booking, referral note, or triage priority."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                  />
                </div>
              </div>

              {formError && (
                <p className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-800">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSaving}
                  className="rounded-lg bg-teal-700 px-5 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {formSaving
                    ? 'Saving...'
                    : editingAppt
                    ? 'Save Changes'
                    : 'Create Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
