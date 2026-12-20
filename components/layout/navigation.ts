import {
  LayoutDashboard,
  Users,
  UserPlus,
  CalendarClock,
  ListOrdered,
  Stethoscope,
  BedDouble,
  ReceiptIndianRupee,
  Pill,
  FlaskConical,
  UserCog,
  BarChart3,
  Settings,
  LucideIcon,
} from 'lucide-react';
import { UserRole } from '@/types';

export interface NavItem {
  key:
    | 'dashboard'
    | 'patients'
    | 'registerPatient'
    | 'appointments'
    | 'opdQueue'
    | 'consultation'
    | 'ipdBeds'
    | 'billing'
    | 'pharmacy'
    | 'laboratory'
    | 'staff'
    | 'reports'
    | 'settings';
  href: string;
  icon: LucideIcon;
  roles: UserRole[];
}

export const NAV_ITEMS: NavItem[] = [
  {
    key: 'dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    roles: ['admin', 'doctor', 'receptionist', 'pharmacist', 'lab_tech'],
  },
  {
    key: 'registerPatient',
    href: '/patients/new',
    icon: UserPlus,
    roles: ['admin', 'receptionist'],
  },
  {
    key: 'patients',
    href: '/patients',
    icon: Users,
    roles: ['admin', 'doctor', 'receptionist', 'pharmacist', 'lab_tech'],
  },
  {
    key: 'appointments',
    href: '/appointments',
    icon: CalendarClock,
    roles: ['admin', 'doctor', 'receptionist'],
  },
  {
    key: 'opdQueue',
    href: '/queue',
    icon: ListOrdered,
    roles: ['admin', 'doctor', 'receptionist'],
  },
  {
    key: 'consultation',
    href: '/consultation',
    icon: Stethoscope,
    roles: ['admin', 'doctor'],
  },
  {
    key: 'ipdBeds',
    href: '/ipd',
    icon: BedDouble,
    roles: ['admin', 'doctor', 'receptionist'],
  },
  {
    key: 'billing',
    href: '/billing',
    icon: ReceiptIndianRupee,
    roles: ['admin', 'receptionist', 'pharmacist'],
  },
  {
    key: 'pharmacy',
    href: '/pharmacy',
    icon: Pill,
    roles: ['admin', 'pharmacist'],
  },
  {
    key: 'laboratory',
    href: '/laboratory',
    icon: FlaskConical,
    roles: ['admin', 'doctor', 'lab_tech'],
  },
  {
    key: 'staff',
    href: '/staff',
    icon: UserCog,
    roles: ['admin', 'receptionist'],
  },
  {
    key: 'reports',
    href: '/reports',
    icon: BarChart3,
    roles: ['admin'],
  },
  {
    key: 'settings',
    href: '/settings',
    icon: Settings,
    roles: ['admin'],
  },
];

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Admin',
  doctor: 'Doctor',
  receptionist: 'Receptionist',
  pharmacist: 'Pharmacist',
  lab_tech: 'Lab Technician',
};
