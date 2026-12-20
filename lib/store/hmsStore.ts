'use client';

import { create } from 'zustand';
import {
  Appointment,
  AppointmentStatus,
  Bed,
  Consultation,
  Department,
  Doctor,
  HospitalSettings,
  Invoice,
  LabTest,
  Language,
  Medicine,
  Patient,
  ToastMessage,
  UserRole,
} from '@/types';
import { INITIAL_PATIENTS } from '@/data/patients';
import { INITIAL_DOCTORS } from '@/data/doctors';
import { INITIAL_DEPARTMENTS } from '@/data/departments';
import { INITIAL_APPOINTMENTS } from '@/data/appointments';
import { INITIAL_CONSULTATIONS } from '@/data/consultations';
import { INITIAL_BEDS } from '@/data/beds';
import { INITIAL_INVOICES } from '@/data/invoices';
import { INITIAL_MEDICINES } from '@/data/medicines';
import { INITIAL_LAB_TESTS } from '@/data/labTests';
import { INITIAL_SETTINGS } from '@/data/settings';

interface HmsState {
  // Auth & UI session
  isAuthenticated: boolean;
  role: UserRole;
  userName: string;
  language: Language;
  sidebarCollapsed: boolean;
  toasts: ToastMessage[];

  // Domain entities (persisted in memory during session)
  patients: Patient[];
  doctors: Doctor[];
  departments: Department[];
  appointments: Appointment[];
  consultations: Consultation[];
  beds: Bed[];
  invoices: Invoice[];
  medicines: Medicine[];
  labTests: LabTest[];
  settings: HospitalSettings;

  // UI & Session actions
  loginAsRole: (role: UserRole, userName?: string) => void;
  logout: () => void;
  setLanguage: (lang: Language) => void;
  toggleSidebar: () => void;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;

  // Internal store mutators used by /lib/services
  setPatients: (patients: Patient[]) => void;
  setAppointments: (appointments: Appointment[]) => void;
  setConsultations: (consultations: Consultation[]) => void;
  setBeds: (beds: Bed[]) => void;
  setInvoices: (invoices: Invoice[]) => void;
  setMedicines: (medicines: Medicine[]) => void;
  setLabTests: (labTests: LabTest[]) => void;
  setDepartments: (departments: Department[]) => void;
  setDoctors: (doctors: Doctor[]) => void;
  setSettings: (settings: HospitalSettings) => void;
}

const ROLE_DEFAULT_NAMES: Record<UserRole, string> = {
  admin: 'Dr. Anand Kulkarni (Medical Director)',
  doctor: 'Dr. Rajesh Kulkarni',
  receptionist: 'Sneha Sawant (Front Desk)',
  pharmacist: 'Milind Joshi (Chief Pharmacist)',
  lab_tech: 'Priya Nair (Lab Supervisor)',
};

export const useHmsStore = create<HmsState>((set) => ({
  isAuthenticated: false,
  role: 'admin',
  userName: ROLE_DEFAULT_NAMES.admin,
  language: 'en',
  sidebarCollapsed: false,
  toasts: [],

  patients: INITIAL_PATIENTS,
  doctors: INITIAL_DOCTORS,
  departments: INITIAL_DEPARTMENTS,
  appointments: INITIAL_APPOINTMENTS,
  consultations: INITIAL_CONSULTATIONS,
  beds: INITIAL_BEDS,
  invoices: INITIAL_INVOICES,
  medicines: INITIAL_MEDICINES,
  labTests: INITIAL_LAB_TESTS,
  settings: INITIAL_SETTINGS,

  loginAsRole: (role, userName) =>
    set({
      isAuthenticated: true,
      role,
      userName: userName || ROLE_DEFAULT_NAMES[role],
    }),

  logout: () => set({ isAuthenticated: false }),

  setLanguage: (language) => set({ language }),

  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

  addToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((state) => ({
      toasts: [...state.toasts, { ...toast, id }],
    }));
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, 3500);
  },

  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  setPatients: (patients) => set({ patients }),
  setAppointments: (appointments) => set({ appointments }),
  setConsultations: (consultations) => set({ consultations }),
  setBeds: (beds) => set({ beds }),
  setInvoices: (invoices) => set({ invoices }),
  setMedicines: (medicines) => set({ medicines }),
  setLabTests: (labTests) => set({ labTests }),
  setDepartments: (departments) => set({ departments }),
  setDoctors: (doctors) => set({ doctors }),
  setSettings: (settings) => set({ settings }),
}));

export function getAppointmentNextStatus(
  current: AppointmentStatus
): AppointmentStatus | null {
  switch (current) {
    case 'Booked':
      return 'Checked-in';
    case 'Checked-in':
      return 'In consultation';
    case 'In consultation':
      return 'Completed';
    default:
      return null;
  }
}
