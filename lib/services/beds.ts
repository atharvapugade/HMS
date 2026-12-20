import { Bed, BedStatus } from '@/types';
import { useHmsStore } from '@/lib/store/hmsStore';
import { getRelativeDateISO } from '@/lib/utils/format';
import { simulateLatency } from './delay';

export async function getBeds(): Promise<Bed[]> {
  await simulateLatency();
  return useHmsStore.getState().beds;
}

export interface AdmitPatientInput {
  patientId: string;
  doctorId: string;
  diagnosis: string;
  expectedDischarge?: string;
}

export async function admitPatientToBed(
  bedId: string,
  input: AdmitPatientInput
): Promise<Bed | undefined> {
  await simulateLatency();
  const state = useHmsStore.getState();
  const patient = state.patients.find((p) => p.id === input.patientId);
  const doctor = state.doctors.find((d) => d.id === input.doctorId);

  if (!patient || !doctor) {
    throw new Error('Patient or Doctor not found');
  }

  let updated: Bed | undefined;
  state.setBeds(
    state.beds.map((b) => {
      if (b.id === bedId) {
        updated = {
          ...b,
          status: 'Occupied',
          patientId: patient.id,
          patientName: patient.name,
          patientUhid: patient.uhid,
          doctorId: doctor.id,
          doctorName: doctor.name,
          admittedAt: getRelativeDateISO(0),
          diagnosis: input.diagnosis,
          expectedDischarge: input.expectedDischarge || getRelativeDateISO(3),
        };
        return updated;
      }
      return b;
    })
  );

  return updated;
}

export async function dischargeBed(bedId: string): Promise<Bed | undefined> {
  await simulateLatency();
  const state = useHmsStore.getState();
  let updated: Bed | undefined;
  state.setBeds(
    state.beds.map((b) => {
      if (b.id === bedId) {
        updated = {
          ...b,
          status: 'Cleaning',
          patientId: undefined,
          patientName: undefined,
          patientUhid: undefined,
          doctorId: undefined,
          doctorName: undefined,
          admittedAt: undefined,
          diagnosis: undefined,
          expectedDischarge: undefined,
        };
        return updated;
      }
      return b;
    })
  );
  return updated;
}

export async function updateBedStatus(
  bedId: string,
  status: BedStatus
): Promise<Bed | undefined> {
  await simulateLatency();
  const state = useHmsStore.getState();
  let updated: Bed | undefined;
  state.setBeds(
    state.beds.map((b) => {
      if (b.id === bedId) {
        updated = { ...b, status };
        return updated;
      }
      return b;
    })
  );
  return updated;
}
