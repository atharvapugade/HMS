import { Consultation, LabTest, PrescriptionItem, Vitals } from '@/types';
import { useHmsStore } from '@/lib/store/hmsStore';
import { getRelativeDateISO } from '@/lib/utils/format';
import { simulateLatency } from './delay';

export async function getConsultations(): Promise<Consultation[]> {
  await simulateLatency();
  return useHmsStore.getState().consultations;
}

export async function getConsultationsByPatient(
  patientId: string
): Promise<Consultation[]> {
  await simulateLatency();
  return useHmsStore
    .getState()
    .consultations.filter((c) => c.patientId === patientId);
}

export interface SaveConsultationInput {
  appointmentId?: string;
  patientId: string;
  doctorId: string;
  vitals: Vitals;
  symptoms: string;
  diagnosis: string;
  notes?: string;
  prescriptions: PrescriptionItem[];
  labOrders: string[];
  followUpDate?: string;
}

export async function saveConsultation(
  input: SaveConsultationInput
): Promise<Consultation> {
  await simulateLatency();
  const state = useHmsStore.getState();
  const patient = state.patients.find((p) => p.id === input.patientId);
  const doctor = state.doctors.find((d) => d.id === input.doctorId);

  if (!patient || !doctor) {
    throw new Error('Patient or Doctor not found');
  }

  const today = getRelativeDateISO(0);
  const newConsultation: Consultation = {
    id: `con-${Date.now()}`,
    appointmentId: input.appointmentId,
    patientId: patient.id,
    patientName: patient.name,
    patientUhid: patient.uhid,
    doctorId: doctor.id,
    doctorName: doctor.name,
    departmentName: doctor.departmentName,
    date: today,
    vitals: input.vitals,
    symptoms: input.symptoms,
    diagnosis: input.diagnosis,
    notes: input.notes,
    prescriptions: input.prescriptions,
    labOrders: input.labOrders,
    followUpDate: input.followUpDate,
  };

  state.setConsultations([newConsultation, ...state.consultations]);

  // Mark linked appointment as Completed
  if (input.appointmentId) {
    state.setAppointments(
      state.appointments.map((a) =>
        a.id === input.appointmentId
          ? { ...a, status: 'Completed', vitals: input.vitals }
          : a
      )
    );
  }

  // Auto-create Lab Orders in the Laboratory queue
  if (input.labOrders.length > 0) {
    const newLabOrders: LabTest[] = input.labOrders.map((testName, i) => ({
      id: `lab-${Date.now()}-${i}`,
      orderNumber: `LAB-26-${String(2000 + state.labTests.length + i + 1)}`,
      patientId: patient.id,
      patientName: patient.name,
      patientUhid: patient.uhid,
      doctorId: doctor.id,
      doctorName: doctor.name,
      testName,
      category: 'Biochemistry',
      orderedAt: today,
      status: 'Ordered',
      price: 550,
    }));
    state.setLabTests([...newLabOrders, ...state.labTests]);
  }

  return newConsultation;
}
