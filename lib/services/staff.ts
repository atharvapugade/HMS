import { Department, Doctor, DoctorStatus } from '@/types';
import { useHmsStore } from '@/lib/store/hmsStore';
import { simulateLatency } from './delay';

export async function getDoctors(): Promise<Doctor[]> {
  await simulateLatency();
  return useHmsStore.getState().doctors;
}

export async function updateDoctorStatus(
  id: string,
  status: DoctorStatus
): Promise<Doctor | undefined> {
  await simulateLatency();
  const state = useHmsStore.getState();
  let updated: Doctor | undefined;
  state.setDoctors(
    state.doctors.map((d) => {
      if (d.id === id) {
        updated = { ...d, status };
        return updated;
      }
      return d;
    })
  );
  return updated;
}

export async function getDepartments(): Promise<Department[]> {
  await simulateLatency();
  return useHmsStore.getState().departments;
}

export async function updateDepartmentFee(
  id: string,
  opdFee: number
): Promise<Department | undefined> {
  await simulateLatency();
  const state = useHmsStore.getState();
  let updated: Department | undefined;
  state.setDepartments(
    state.departments.map((dept) => {
      if (dept.id === id) {
        updated = { ...dept, opdFee };
        return updated;
      }
      return dept;
    })
  );
  return updated;
}
