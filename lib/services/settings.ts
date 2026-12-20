import { HospitalSettings } from '@/types';
import { useHmsStore } from '@/lib/store/hmsStore';
import { simulateLatency } from './delay';

export async function getSettings(): Promise<HospitalSettings> {
  await simulateLatency();
  return useHmsStore.getState().settings;
}

export async function updateSettings(
  patch: Partial<HospitalSettings>
): Promise<HospitalSettings> {
  await simulateLatency();
  const state = useHmsStore.getState();
  const updated = { ...state.settings, ...patch };
  state.setSettings(updated);
  return updated;
}
