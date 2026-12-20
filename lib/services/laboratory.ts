import { LabCategory, LabParameter, LabTest, LabTestStatus } from '@/types';
import { useHmsStore } from '@/lib/store/hmsStore';
import { getRelativeDateISO } from '@/lib/utils/format';
import { simulateLatency } from './delay';

export async function getLabTests(): Promise<LabTest[]> {
  await simulateLatency();
  return useHmsStore.getState().labTests;
}

export interface CreateLabOrderInput {
  patientId: string;
  doctorId: string;
  testName: string;
  category: LabCategory;
  price: number;
}

export async function createLabOrder(
  input: CreateLabOrderInput
): Promise<LabTest> {
  await simulateLatency();
  const state = useHmsStore.getState();
  const patient = state.patients.find((p) => p.id === input.patientId);
  const doctor = state.doctors.find((d) => d.id === input.doctorId);

  if (!patient || !doctor) throw new Error('Patient or Doctor not found');

  const newOrder: LabTest = {
    id: `lab-${Date.now()}`,
    orderNumber: `LAB-26-${String(2000 + state.labTests.length + 1)}`,
    patientId: patient.id,
    patientName: patient.name,
    patientUhid: patient.uhid,
    doctorId: doctor.id,
    doctorName: doctor.name,
    testName: input.testName,
    category: input.category,
    orderedAt: getRelativeDateISO(0),
    status: 'Ordered',
    price: input.price,
  };

  state.setLabTests([newOrder, ...state.labTests]);
  return newOrder;
}

export async function updateLabTestStatus(
  id: string,
  status: LabTestStatus,
  parameters?: LabParameter[],
  remarks?: string
): Promise<LabTest | undefined> {
  await simulateLatency();
  const state = useHmsStore.getState();
  const today = getRelativeDateISO(0);
  let updated: LabTest | undefined;

  state.setLabTests(
    state.labTests.map((t) => {
      if (t.id === id) {
        updated = {
          ...t,
          status,
          sampleCollectedAt:
            status === 'Sample Collected' && !t.sampleCollectedAt
              ? `${today} ${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`
              : t.sampleCollectedAt,
          completedAt:
            status === 'Report Ready'
              ? `${today} ${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`
              : t.completedAt,
          parameters: parameters ?? t.parameters,
          remarks: remarks ?? t.remarks,
        };
        return updated;
      }
      return t;
    })
  );

  return updated;
}
