import { LabCategory, LabTest, LabTestStatus } from '@/types';
import { getRelativeDateISO } from '@/lib/utils/format';
import { INITIAL_PATIENTS } from './patients';
import { INITIAL_DOCTORS } from './doctors';

const LAB_CATALOG: { name: string; category: LabCategory; price: number }[] = [
  { name: 'Complete Blood Count (CBC)', category: 'Haematology', price: 350 },
  { name: 'Liver Function Test (LFT)', category: 'Biochemistry', price: 750 },
  { name: 'Kidney Function Test (KFT)', category: 'Biochemistry', price: 700 },
  { name: 'Lipid Profile', category: 'Biochemistry', price: 650 },
  { name: 'HbA1c (Glycated Haemoglobin)', category: 'Biochemistry', price: 550 },
  { name: 'Thyroid Profile (T3, T4, TSH)', category: 'Biochemistry', price: 600 },
  { name: 'Dengue NS1 Antigen', category: 'Microbiology', price: 850 },
  { name: 'Widal Test (Typhoid)', category: 'Microbiology', price: 300 },
  { name: 'Urine Routine & Microscopy', category: 'Pathology', price: 250 },
  { name: 'C-Reactive Protein (CRP)', category: 'Biochemistry', price: 450 },
  { name: 'Chest X-Ray (PA View)', category: 'Radiology', price: 500 },
  { name: 'Serum Electrolytes (Na, K, Cl)', category: 'Biochemistry', price: 480 },
];

export const INITIAL_LAB_TESTS: LabTest[] = Array.from({ length: 35 }, (_, idx) => {
  const num = idx + 1;
  const spec = LAB_CATALOG[idx % LAB_CATALOG.length];
  const patient = INITIAL_PATIENTS[(idx * 2) % INITIAL_PATIENTS.length];
  const doctor = INITIAL_DOCTORS[idx % INITIAL_DOCTORS.length];

  let status: LabTestStatus = 'Report Ready';
  if (idx < 5) status = 'Ordered';
  else if (idx < 10) status = 'Sample Collected';
  else if (idx < 14) status = 'In Progress';

  const dayOffset = idx < 14 ? 0 : -((idx - 14) % 5) - 1;
  const orderedAt = getRelativeDateISO(dayOffset);

  return {
    id: `lab-${num}`,
    orderNumber: `LAB-26-${String(1000 + num)}`,
    patientId: patient.id,
    patientName: patient.name,
    patientUhid: patient.uhid,
    doctorId: doctor.id,
    doctorName: doctor.name,
    testName: spec.name,
    category: spec.category,
    orderedAt,
    sampleCollectedAt:
      status !== 'Ordered' ? `${orderedAt} 10:15 AM` : undefined,
    completedAt: status === 'Report Ready' ? `${orderedAt} 02:30 PM` : undefined,
    status,
    price: spec.price,
    parameters:
      status === 'Report Ready'
        ? [
            {
              name:
                spec.category === 'Haematology'
                  ? 'Haemoglobin'
                  : spec.name.includes('HbA1c')
                  ? 'HbA1c'
                  : 'Primary Marker',
              value:
                spec.category === 'Haematology'
                  ? '13.4'
                  : spec.name.includes('HbA1c')
                  ? '6.8'
                  : 'Normal / Negative',
              unit:
                spec.category === 'Haematology'
                  ? 'g/dL'
                  : spec.name.includes('HbA1c')
                  ? '%'
                  : '',
              normalRange:
                spec.category === 'Haematology'
                  ? '12.0 - 16.0'
                  : spec.name.includes('HbA1c')
                  ? '< 5.7'
                  : 'Reference Normal',
              flag: spec.name.includes('HbA1c') ? 'High' : 'Normal',
            },
            {
              name:
                spec.category === 'Haematology'
                  ? 'Total WBC Count'
                  : 'Secondary Index',
              value: spec.category === 'Haematology' ? '7,800' : 'Within Limit',
              unit: spec.category === 'Haematology' ? '/cumm' : '',
              normalRange:
                spec.category === 'Haematology' ? '4,000 - 11,000' : 'Normal',
              flag: 'Normal',
            },
          ]
        : undefined,
    remarks:
      status === 'Report Ready'
        ? 'Verified by Dr. Pathologist. Correlate clinically.'
        : undefined,
  };
});
