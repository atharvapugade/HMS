import { Appointment, AppointmentStatus, AppointmentType } from '@/types';
import { getRelativeDateISO } from '@/lib/utils/format';
import { INITIAL_PATIENTS } from './patients';
import { INITIAL_DOCTORS } from './doctors';

const SLOTS = [
  '09:30 AM',
  '09:45 AM',
  '10:00 AM',
  '10:15 AM',
  '10:30 AM',
  '11:00 AM',
  '11:15 AM',
  '11:30 AM',
  '12:00 PM',
  '12:30 PM',
  '05:30 PM',
  '06:00 PM',
  '06:30 PM',
  '07:00 PM',
];

const COMPLAINTS = [
  'Fever and body ache since 3 days',
  'Routine blood pressure and sugar follow-up',
  'Dry cough and throat irritation',
  'Knee pain while climbing stairs',
  'Chest tightness on exertion',
  'Antenatal check-up — 2nd trimester',
  'Earache and blocked nose',
  'Skin rash on forearms',
  'Blurred vision in left eye',
  'Paediatric vaccination & growth check',
  'Lower back pain radiating to leg',
  'Migraine headache and acidity',
];

// 80 appointments across last 6 days + today (day 0 has 18 appointments for rich live OPD & Queue demo)
export const INITIAL_APPOINTMENTS: Appointment[] = Array.from({ length: 80 }, (_, idx) => {
  const num = idx + 1;
  // First 18 are today (offset 0), remaining 62 distributed across -1 to -6
  let dayOffset = 0;
  if (idx >= 18) {
    dayOffset = -1 - ((idx - 18) % 6);
  }

  const patient = INITIAL_PATIENTS[(idx * 3) % INITIAL_PATIENTS.length];
  const doctor = INITIAL_DOCTORS[idx % INITIAL_DOCTORS.length];

  let status: AppointmentStatus = 'Completed';
  if (dayOffset === 0) {
    const pos = idx; // 0..17
    if (pos < 4) status = 'Completed';
    else if (pos < 7) status = 'In consultation';
    else if (pos < 13) status = 'Checked-in';
    else if (pos < 17) status = 'Booked';
    else status = 'Cancelled';
  } else {
    status = idx % 13 === 0 ? 'Cancelled' : 'Completed';
  }

  const type: AppointmentType =
    idx % 15 === 0 ? 'Emergency' : idx % 3 === 0 ? 'Follow-up' : 'New';

  const hasVitals =
    status === 'Checked-in' || status === 'In consultation' || status === 'Completed';

  return {
    id: `apt-${num}`,
    tokenNumber: dayOffset === 0 ? idx + 1 : 100 + idx,
    patientId: patient.id,
    patientName: patient.name,
    patientUhid: patient.uhid,
    patientPhone: patient.phone,
    doctorId: doctor.id,
    doctorName: doctor.name,
    departmentId: doctor.departmentId,
    departmentName: doctor.departmentName,
    date: getRelativeDateISO(dayOffset),
    slot: SLOTS[idx % SLOTS.length],
    type,
    status,
    chiefComplaint: COMPLAINTS[idx % COMPLAINTS.length],
    vitals: hasVitals
      ? {
          bp: `${112 + (idx % 30)}/${72 + (idx % 16)}`,
          pulse: 68 + (idx % 24),
          temp: Number((98.2 + (idx % 5) * 0.4).toFixed(1)),
          spo2: 96 + (idx % 4),
          weight: 54 + (idx % 28),
          recordedAt: `${getRelativeDateISO(dayOffset)}T09:40:00`,
        }
      : undefined,
  };
});
