import {
  Appointment,
  AppointmentStatus,
  AppointmentType,
  Vitals,
} from '@/types';
import { useHmsStore } from '@/lib/store/hmsStore';
import { simulateLatency } from './delay';

export async function getAppointments(): Promise<Appointment[]> {
  await simulateLatency();
  return useHmsStore.getState().appointments;
}

export interface CreateAppointmentInput {
  patientId: string;
  doctorId: string;
  date: string;
  slot: string;
  type: AppointmentType;
  chiefComplaint?: string;
}

export async function createAppointment(
  input: CreateAppointmentInput
): Promise<Appointment> {
  await simulateLatency();
  const state = useHmsStore.getState();
  const patient = state.patients.find((p) => p.id === input.patientId);
  const doctor = state.doctors.find((d) => d.id === input.doctorId);

  if (!patient || !doctor) {
    throw new Error('Patient or Doctor not found');
  }

  const sameDayAppointments = state.appointments.filter(
    (a) => a.date === input.date
  );
  const maxToken = sameDayAppointments.reduce(
    (max, a) => Math.max(max, a.tokenNumber),
    0
  );

  const newAppointment: Appointment = {
    id: `apt-${Date.now()}`,
    tokenNumber: maxToken + 1,
    patientId: patient.id,
    patientName: patient.name,
    patientUhid: patient.uhid,
    patientPhone: patient.phone,
    doctorId: doctor.id,
    doctorName: doctor.name,
    departmentId: doctor.departmentId,
    departmentName: doctor.departmentName,
    date: input.date,
    slot: input.slot,
    type: input.type,
    status: 'Booked',
    chiefComplaint: input.chiefComplaint,
  };

  state.setAppointments([newAppointment, ...state.appointments]);
  return newAppointment;
}

export async function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus,
  vitals?: Vitals
): Promise<Appointment | undefined> {
  await simulateLatency();
  const state = useHmsStore.getState();
  let updated: Appointment | undefined;
  const next = state.appointments.map((a) => {
    if (a.id === id) {
      updated = {
        ...a,
        status,
        vitals: vitals ?? a.vitals,
      };
      return updated;
    }
    return a;
  });
  state.setAppointments(next);
  return updated;
}
