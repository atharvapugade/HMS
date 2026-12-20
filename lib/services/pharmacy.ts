import { Medicine } from '@/types';
import { useHmsStore } from '@/lib/store/hmsStore';
import { simulateLatency } from './delay';

export async function getMedicines(): Promise<Medicine[]> {
  await simulateLatency();
  return useHmsStore.getState().medicines;
}

export async function dispenseMedicines(
  items: { medicineId: string; quantity: number }[]
): Promise<void> {
  await simulateLatency();
  const state = useHmsStore.getState();
  const qtyMap = new Map(items.map((i) => [i.medicineId, i.quantity]));

  state.setMedicines(
    state.medicines.map((med) => {
      const deduct = qtyMap.get(med.id);
      if (!deduct) return med;
      return {
        ...med,
        stock: Math.max(0, med.stock - deduct),
      };
    })
  );
}

export async function addMedicineStock(
  medicineId: string,
  quantity: number,
  batchNumber?: string,
  expiryDate?: string
): Promise<Medicine | undefined> {
  await simulateLatency();
  const state = useHmsStore.getState();
  let updated: Medicine | undefined;
  state.setMedicines(
    state.medicines.map((med) => {
      if (med.id === medicineId) {
        updated = {
          ...med,
          stock: med.stock + quantity,
          batchNumber: batchNumber || med.batchNumber,
          expiryDate: expiryDate || med.expiryDate,
        };
        return updated;
      }
      return med;
    })
  );
  return updated;
}
