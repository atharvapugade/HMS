import { Patient } from '@/types';
import { useHmsStore } from '@/lib/store/hmsStore';
import { generateUHID, getRelativeDateISO } from '@/lib/utils/format';
import { simulateLatency } from './delay';

export async function getPatients(): Promise<Patient[]> {
  await simulateLatency();
  return useHmsStore.getState().patients;
}

export async function getPatientById(id: string): Promise<Patient | undefined> {
  await simulateLatency();
  return useHmsStore.getState().patients.find((p) => p.id === id);
}

export type CreatePatientInput = Omit<Patient, 'id' | 'uhid' | 'registeredAt'>;

export async function createPatient(input: CreatePatientInput): Promise<Patient> {
  await simulateLatency();
  const state = useHmsStore.getState();
  const newPatient: Patient = {
    ...input,
    id: `pat-${Date.now()}`,
    uhid: generateUHID(state.patients.length),
    registeredAt: getRelativeDateISO(0),
    lastVisitAt: getRelativeDateISO(0),
  };
  state.setPatients([newPatient, ...state.patients]);
  return newPatient;
}

export async function updatePatient(
  id: string,
  patch: Partial<Patient>
): Promise<Patient | undefined> {
  await simulateLatency();
  const state = useHmsStore.getState();
  let updated: Patient | undefined;
  const next = state.patients.map((p) => {
    if (p.id === id) {
      updated = { ...p, ...patch };
      return updated;
    }
    return p;
  });
  state.setPatients(next);
  return updated;
}
