import {
  Timestamp,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { ShieldAlert, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AppointmentModal } from './components/AppointmentModal';
import { AuthModal } from './components/AuthModal';
import { DoctorProfileModal } from './components/DoctorProfileModal';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { useAuth } from './contexts/AuthContext';
import { OperationType, db, handleFirestoreError } from './firebase';
import { AboutPage } from './pages/AboutPage';
import { AdminPortalPage } from './pages/AdminPortalPage';
import { DepartmentsPage } from './pages/DepartmentsPage';
import { DoctorsPage } from './pages/DoctorsPage';
import { HomePage } from './pages/HomePage';
import {
  Appointment,
  AppointmentStatus,
  BookingInitialContext,
  Doctor,
  PageRoute,
} from './types';

function formatTimestampIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  return new Date().toISOString();
}

export default function App() {
  const { user, userProfile, authReady, isVerified, updateUserProfile } = useAuth();

  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string | undefined>(undefined);
  const [accessDeniedNotice, setAccessDeniedNotice] = useState(false);

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingTab, setBookingTab] = useState<'book' | 'manage'>('book');
  const [bookingContext, setBookingContext] = useState<BookingInitialContext | undefined>(
    undefined
  );
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [profileDoctor, setProfileDoctor] = useState<Doctor | null>(null);

  // Subscribe to the signed-in user's appointments in Firestore
  useEffect(() => {
    if (!authReady || !user || !isVerified) {
      setAppointments([]);
      return;
    }

    const appointmentsQuery = query(
      collection(db, 'appointments'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      appointmentsQuery,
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
        setAppointments(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'appointments');
      }
    );

    return () => unsubscribe();
  }, [authReady, user, isVerified]);

  const handleNavigate = (page: PageRoute, departmentId?: string) => {
    setCurrentPage(page);
    setSelectedDepartmentId(departmentId);
    if (page !== 'home') {
      setAccessDeniedNotice(false);
    }
  };

  const handleAccessDeniedRedirect = () => {
    setAccessDeniedNotice(true);
    setCurrentPage('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBooking = (context?: BookingInitialContext) => {
    setBookingContext(context);
    setBookingTab('book');
    setBookingModalOpen(true);
  };

  const handleOpenAppointments = () => {
    setBookingTab('manage');
    setBookingModalOpen(true);
  };

  const handleCreateAppointment = async (
    payload: Omit<Appointment, 'id' | 'userId' | 'createdAt' | 'updatedAt' | 'status'>
  ): Promise<Appointment> => {
    if (!user || !isVerified) {
      throw new Error('Please sign in with a verified account before booking.');
    }

    const appointmentId = `appt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const path = `appointments/${appointmentId}`;
    const docRef = doc(db, 'appointments', appointmentId);

    const sanitizedPayload = {
      userId: user.uid,
      referenceCode: payload.referenceCode.slice(0, 20),
      departmentId: payload.departmentId.slice(0, 40),
      doctorId: payload.doctorId.slice(0, 64),
      date: payload.date.slice(0, 10),
      timeSlot: payload.timeSlot.slice(0, 20),
      visitType: payload.visitType,
      patientName: payload.patientName.trim().slice(0, 100),
      patientPhone: payload.patientPhone.trim().slice(0, 30),
      patientEmail: payload.patientEmail.trim().slice(0, 150),
      notes: payload.notes.trim().slice(0, 500),
      status: 'Confirmed' as const,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(docRef, sanitizedPayload);

      if (
        userProfile &&
        (!userProfile.phone || userProfile.fullName !== sanitizedPayload.patientName)
      ) {
        await updateUserProfile(
          sanitizedPayload.patientName,
          userProfile.phone || sanitizedPayload.patientPhone
        );
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }

    return {
      ...sanitizedPayload,
      id: appointmentId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  };

  const handleCancelAppointment = async (appointmentId: string) => {
    if (!user || !isVerified) return;
    const path = `appointments/${appointmentId}`;
    const docRef = doc(db, 'appointments', appointmentId);
    try {
      await updateDoc(docRef, {
        status: 'Cancelled',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const activeAppointmentsCount = appointments.filter((a) => a.status === 'Confirmed').length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        currentPage={currentPage}
        onNavigate={(page) => handleNavigate(page)}
        onOpenBooking={() => handleOpenBooking()}
        onOpenAccount={() => setAccountModalOpen(true)}
      />

      {accessDeniedNotice && currentPage === 'home' && (
        <div className="border-b border-rose-200 bg-rose-50 px-4 py-3">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 text-xs text-rose-900 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 font-medium">
              <ShieldAlert className="h-4 w-4 text-rose-700 shrink-0" />
              <span>Access Denied: Admin privileges required.</span>
            </div>
            <button
              type="button"
              onClick={() => setAccessDeniedNotice(false)}
              aria-label="Dismiss access denied notice"
              className="rounded p-1 text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            onOpenBooking={handleOpenBooking}
            onSelectDoctorProfile={setProfileDoctor}
          />
        )}
        {currentPage === 'about' && (
          <AboutPage onNavigate={handleNavigate} onOpenBooking={handleOpenBooking} />
        )}
        {currentPage === 'departments' && (
          <DepartmentsPage
            initialDepartmentId={selectedDepartmentId}
            onNavigate={handleNavigate}
            onOpenBooking={handleOpenBooking}
            onSelectDoctorProfile={setProfileDoctor}
          />
        )}
        {currentPage === 'doctors' && (
          <DoctorsPage
            onOpenBooking={handleOpenBooking}
            onSelectDoctorProfile={setProfileDoctor}
          />
        )}
        {currentPage === 'admin' && (
          <AdminPortalPage
            onExitAdmin={() => handleNavigate('home')}
            onAccessDeniedRedirect={handleAccessDeniedRedirect}
          />
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onOpenBooking={() => handleOpenBooking()}
        onOpenAppointments={handleOpenAppointments}
        appointmentCount={activeAppointmentsCount}
      />

      <AppointmentModal
        isOpen={bookingModalOpen}
        initialTab={bookingTab}
        initialContext={bookingContext}
        appointments={appointments}
        onClose={() => setBookingModalOpen(false)}
        onCreateAppointment={handleCreateAppointment}
        onCancelAppointment={handleCancelAppointment}
      />

      <AuthModal
        isOpen={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        onOpenAppointments={handleOpenAppointments}
        onOpenAdmin={() => handleNavigate('admin')}
        appointmentCount={activeAppointmentsCount}
      />

      <DoctorProfileModal
        doctor={profileDoctor}
        onClose={() => setProfileDoctor(null)}
        onBookWithDoctor={(docItem, timeSlot) => {
          setProfileDoctor(null);
          handleOpenBooking({
            departmentId: docItem.departmentId,
            doctorId: docItem.id,
            timeSlot,
          });
        }}
      />
    </div>
  );
}
