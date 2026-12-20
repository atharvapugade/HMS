import { Bed, BedStatus, WardType } from '@/types';
import { getRelativeDateISO } from '@/lib/utils/format';
import { INITIAL_PATIENTS } from './patients';
import { INITIAL_DOCTORS } from './doctors';

const WARD_CONFIG: {
  ward: WardType;
  prefix: string;
  count: number;
  floor: string;
  rate: number;
}[] = [
  { ward: 'General', prefix: 'GW', count: 14, floor: '1st Floor', rate: 1500 },
  { ward: 'Semi-private', prefix: 'SP', count: 10, floor: '2nd Floor', rate: 3000 },
  { ward: 'Private', prefix: 'PV', count: 8, floor: '3rd Floor', rate: 5500 },
  { ward: 'ICU', prefix: 'ICU', count: 8, floor: '2nd Floor (Critical)', rate: 9500 },
];

const IPD_DIAGNOSES = [
  'Dengue Fever with Thrombocytopenia',
  'Acute Coronary Syndrome (Observation)',
  'Post-op Total Knee Replacement',
  'Lower Respiratory Tract Infection',
  'Laparoscopic Cholecystectomy Recovery',
  'Uncontrolled Type 2 Diabetes & Ketoacidosis',
  'Normal Delivery — Postpartum Care',
  'Severe Gastroenteritis & Dehydration',
  'Fracture Neck of Femur (Post-ORIF)',
  'Hypertensive Urgency',
];

let bedCounter = 0;
let patientCursor = 10;

export const INITIAL_BEDS: Bed[] = WARD_CONFIG.flatMap((cfg) =>
  Array.from({ length: cfg.count }, (_, i) => {
    bedCounter++;
    const num = i + 1;
    const bedNumber = `${cfg.prefix}-${String(num).padStart(2, '0')}`;

    // Deterministic realistic occupancy: ~25 occupied, 4 cleaning, 3 reserved, 8 available
    let status: BedStatus = 'Available';
    if (bedCounter % 10 === 4) status = 'Cleaning';
    else if (bedCounter % 12 === 7) status = 'Reserved';
    else if (i < Math.ceil(cfg.count * 0.65)) status = 'Occupied';

    const patient =
      status === 'Occupied'
        ? INITIAL_PATIENTS[patientCursor++ % INITIAL_PATIENTS.length]
        : undefined;
    const doctor =
      status === 'Occupied'
        ? INITIAL_DOCTORS[bedCounter % INITIAL_DOCTORS.length]
        : undefined;

    return {
      id: `bed-${bedCounter}`,
      bedNumber,
      ward: cfg.ward,
      floor: cfg.floor,
      dailyRate: cfg.rate,
      status,
      patientId: patient?.id,
      patientName: patient?.name,
      patientUhid: patient?.uhid,
      doctorId: doctor?.id,
      doctorName: doctor?.name,
      admittedAt: status === 'Occupied' ? getRelativeDateISO(-(bedCounter % 5) - 1) : undefined,
      diagnosis:
        status === 'Occupied'
          ? IPD_DIAGNOSES[bedCounter % IPD_DIAGNOSES.length]
          : undefined,
      expectedDischarge:
        status === 'Occupied' ? getRelativeDateISO((bedCounter % 3) + 1) : undefined,
    };
  })
);
