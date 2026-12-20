export type UserRole =
  | 'admin'
  | 'doctor'
  | 'receptionist'
  | 'pharmacist'
  | 'lab_tech';

export type Language = 'en' | 'hi' | 'mr';

export type Gender = 'Male' | 'Female' | 'Other';

export type PaymentType =
  | 'Cash'
  | 'UPI'
  | 'Card'
  | 'Insurance'
  | 'Ayushman Bharat'
  | 'TPA';

export type BloodGroup =
  | 'A+'
  | 'A-'
  | 'B+'
  | 'B-'
  | 'AB+'
  | 'AB-'
  | 'O+'
  | 'O-';

export interface Department {
  id: string;
  name: string;
  code: string;
  opdFee: number;
  description: string;
  active: boolean;
}

export type DoctorStatus = 'Available' | 'In OPD' | 'On Leave' | 'In OT';

export interface Doctor {
  id: string;
  name: string;
  qualification: string;
  specialization: string;
  departmentId: string;
  departmentName: string;
  phone: string;
  email: string;
  opdFee: number;
  opdTimings: string;
  availableDays: string[];
  roomNumber: string;
  status: DoctorStatus;
}

export interface Patient {
  id: string;
  uhid: string;
  name: string;
  age: number;
  gender: Gender;
  phone: string;
  abhaId?: string;
  maskedAadhaar: string;
  bloodGroup: BloodGroup;
  address: string;
  city: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  paymentType: PaymentType;
  insuranceProvider?: string;
  registeredAt: string;
  lastVisitAt?: string;
}

export interface Vitals {
  bp: string;
  pulse: number;
  temp: number;
  spo2: number;
  weight: number;
  height?: number;
  recordedAt: string;
}

export type AppointmentStatus =
  | 'Booked'
  | 'Checked-in'
  | 'In consultation'
  | 'Completed'
  | 'Cancelled';

export type AppointmentType = 'New' | 'Follow-up' | 'Emergency';

export interface Appointment {
  id: string;
  tokenNumber: number;
  patientId: string;
  patientName: string;
  patientUhid: string;
  patientPhone: string;
  doctorId: string;
  doctorName: string;
  departmentId: string;
  departmentName: string;
  date: string; // YYYY-MM-DD
  slot: string;
  type: AppointmentType;
  status: AppointmentStatus;
  chiefComplaint?: string;
  vitals?: Vitals;
}

export interface PrescriptionItem {
  medicineId?: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  durationDays: number;
  instructions: string;
}

export interface Consultation {
  id: string;
  appointmentId?: string;
  patientId: string;
  patientName: string;
  patientUhid: string;
  doctorId: string;
  doctorName: string;
  departmentName: string;
  date: string; // YYYY-MM-DD
  vitals: Vitals;
  symptoms: string;
  diagnosis: string;
  notes?: string;
  prescriptions: PrescriptionItem[];
  labOrders: string[];
  followUpDate?: string;
}

export type WardType = 'General' | 'Semi-private' | 'Private' | 'ICU';
export type BedStatus = 'Available' | 'Occupied' | 'Cleaning' | 'Reserved';

export interface Bed {
  id: string;
  bedNumber: string;
  ward: WardType;
  floor: string;
  dailyRate: number;
  status: BedStatus;
  patientId?: string;
  patientName?: string;
  patientUhid?: string;
  doctorId?: string;
  doctorName?: string;
  admittedAt?: string;
  diagnosis?: string;
  expectedDischarge?: string;
}

export type InvoiceCategory =
  | 'Consultation'
  | 'Procedure'
  | 'Medicine'
  | 'Room'
  | 'Lab';

export interface InvoiceItem {
  id: string;
  description: string;
  category: InvoiceCategory;
  quantity: number;
  unitPrice: number;
  gstPercent: number;
  total: number;
}

export interface PaymentSplit {
  cash: number;
  upi: number;
  card: number;
  insurance: number;
}

export type InvoiceStatus = 'Paid' | 'Partial' | 'Due';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  patientId: string;
  patientName: string;
  patientUhid: string;
  date: string; // YYYY-MM-DD
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  gstTotal: number;
  grandTotal: number;
  paidAmount: number;
  dueAmount: number;
  status: InvoiceStatus;
  paymentMode: 'Cash' | 'UPI' | 'Card' | 'Insurance' | 'Split';
  paymentSplit?: PaymentSplit;
}

export type MedicineUnit = 'Tab' | 'Cap' | 'Bottle' | 'Vial' | 'Tube' | 'Strip';

export interface Medicine {
  id: string;
  name: string;
  genericName: string;
  category: string;
  manufacturer: string;
  batchNumber: string;
  expiryDate: string; // YYYY-MM-DD
  stock: number;
  reorderLevel: number;
  unitPrice: number;
  gstPercent: number;
  unit: MedicineUnit;
}

export type LabCategory =
  | 'Haematology'
  | 'Biochemistry'
  | 'Microbiology'
  | 'Radiology'
  | 'Pathology';

export type LabTestStatus =
  | 'Ordered'
  | 'Sample Collected'
  | 'In Progress'
  | 'Report Ready';

export interface LabParameter {
  name: string;
  value: string;
  unit: string;
  normalRange: string;
  flag?: 'Normal' | 'High' | 'Low';
}

export interface LabTest {
  id: string;
  orderNumber: string;
  patientId: string;
  patientName: string;
  patientUhid: string;
  doctorId: string;
  doctorName: string;
  testName: string;
  category: LabCategory;
  orderedAt: string; // YYYY-MM-DD
  sampleCollectedAt?: string;
  completedAt?: string;
  status: LabTestStatus;
  price: number;
  parameters?: LabParameter[];
  remarks?: string;
}

export interface HospitalSettings {
  name: string;
  tagline: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email: string;
  gstin: string;
  registrationNumber: string;
  logoUrl?: string;
  defaultConsultationFee: number;
  registrationFee: number;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'warning' | 'info';
}
