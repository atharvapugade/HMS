import { Invoice, InvoiceItem, InvoiceStatus } from '@/types';
import { getRelativeDateISO } from '@/lib/utils/format';
import { INITIAL_PATIENTS } from './patients';

const MODES: ('Cash' | 'UPI' | 'Card' | 'Insurance' | 'Split')[] = [
  'UPI',
  'Cash',
  'Card',
  'Insurance',
  'UPI',
  'Split',
];

export const INITIAL_INVOICES: Invoice[] = Array.from({ length: 50 }, (_, idx) => {
  const num = idx + 1;
  const patient = INITIAL_PATIENTS[(idx * 2 + 1) % INITIAL_PATIENTS.length];
  // First 12 invoices today, remaining 38 across last 6 days
  const dayOffset = idx < 12 ? 0 : -1 - ((idx - 12) % 6);
  const date = getRelativeDateISO(dayOffset);

  const opdFee = 500 + (idx % 4) * 100;
  const labFee = idx % 2 === 0 ? 650 : 0;
  const medFee = idx % 3 === 0 ? 480 : 220;
  const roomFee = idx % 7 === 0 ? 3000 : 0;

  const items: InvoiceItem[] = [
    {
      id: `item-${num}-1`,
      description: 'OPD Consultation Charges',
      category: 'Consultation',
      quantity: 1,
      unitPrice: opdFee,
      gstPercent: 0,
      total: opdFee,
    },
    ...(labFee > 0
      ? [
          {
            id: `item-${num}-2`,
            description: 'Diagnostic Lab Investigations',
            category: 'Lab' as const,
            quantity: 1,
            unitPrice: labFee,
            gstPercent: 0,
            total: labFee,
          },
        ]
      : []),
    {
      id: `item-${num}-3`,
      description: 'Pharmacy Medicines',
      category: 'Medicine' as const,
      quantity: 1,
      unitPrice: medFee,
      gstPercent: 12,
      total: Math.round(medFee * 1.12),
    },
    ...(roomFee > 0
      ? [
          {
            id: `item-${num}-4`,
            description: 'IPD Semi-private Bed (1 Day)',
            category: 'Room' as const,
            quantity: 1,
            unitPrice: roomFee,
            gstPercent: 5,
            total: Math.round(roomFee * 1.05),
          },
        ]
      : []),
  ];

  const subtotal = items.reduce((acc, it) => acc + it.unitPrice * it.quantity, 0);
  const gstTotal = items.reduce(
    (acc, it) => acc + Math.round((it.unitPrice * it.quantity * it.gstPercent) / 100),
    0
  );
  const discount = idx % 5 === 0 ? 100 : 0;
  const grandTotal = subtotal + gstTotal - discount;

  let status: InvoiceStatus = 'Paid';
  if (idx % 9 === 3) status = 'Due';
  else if (idx % 9 === 6) status = 'Partial';

  const paidAmount =
    status === 'Paid'
      ? grandTotal
      : status === 'Partial'
      ? Math.round(grandTotal * 0.5)
      : 0;
  const dueAmount = grandTotal - paidAmount;
  const mode = MODES[idx % MODES.length];

  return {
    id: `inv-${num}`,
    invoiceNumber: `INV-SSMH-${String(26000 + num)}`,
    patientId: patient.id,
    patientName: patient.name,
    patientUhid: patient.uhid,
    date,
    items,
    subtotal,
    discount,
    gstTotal,
    grandTotal,
    paidAmount,
    dueAmount,
    status,
    paymentMode: mode,
    paymentSplit:
      mode === 'Split' && paidAmount > 0
        ? {
            cash: Math.round(paidAmount * 0.4),
            upi: paidAmount - Math.round(paidAmount * 0.4),
            card: 0,
            insurance: 0,
          }
        : undefined,
  };
});
