export type PageRoute = 'home' | 'about' | 'departments' | 'doctors' | 'admin';

export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';

export interface Department {
  id: string;
  code: string;
  name: string;
  shortName: string;
  floor: string;
  phoneExt: string;
  tagline: string;
  description: string;
  procedures: string[];
  annualVolume: string;
  clinicalUnitNote: string;
  headDoctorId: string;
}

export interface Doctor {
  id: string;
  name: string;
  credentials: string;
  role: string;
  departmentId: string;
  subSpecialty: string;
  experienceYears: number;
  education: string;
  languages: string[];
  consultationFee: number;
  availableDays: DayOfWeek[];
  slots: string[];
  bio: string;
  image?: string;
  isChair?: boolean;
}

export type VisitType = 'In-Person Consultation' | 'Follow-Up Visit' | 'Second Opinion';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type AppointmentStatus = 'Confirmed' | 'Completed' | 'Cancelled';

export interface Appointment {
  id: string;
  userId: string;
  referenceCode: string;
  departmentId: string;
  doctorId: string;
  date: string;
  timeSlot: string;
  visitType: VisitType;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  notes: string;
  createdAt: string;
  updatedAt?: string;
  status: AppointmentStatus;
}

export interface BookingInitialContext {
  departmentId?: string;
  doctorId?: string;
  timeSlot?: string;
}
