import { Invoice, InvoiceItem, InvoiceStatus, PaymentSplit } from '@/types';
import { useHmsStore } from '@/lib/store/hmsStore';
import { getRelativeDateISO } from '@/lib/utils/format';
import { simulateLatency } from './delay';

export async function getInvoices(): Promise<Invoice[]> {
  await simulateLatency();
  return useHmsStore.getState().invoices;
}

export async function getInvoicesByPatient(
  patientId: string
): Promise<Invoice[]> {
  await simulateLatency();
  return useHmsStore
    .getState()
    .invoices.filter((inv) => inv.patientId === patientId);
}

export interface CreateInvoiceInput {
  patientId: string;
  items: Omit<InvoiceItem, 'id' | 'total'>[];
  discount: number;
  paidAmount: number;
  paymentMode: 'Cash' | 'UPI' | 'Card' | 'Insurance' | 'Split';
  paymentSplit?: PaymentSplit;
}

export async function createInvoice(
  input: CreateInvoiceInput
): Promise<Invoice> {
  await simulateLatency();
  const state = useHmsStore.getState();
  const patient = state.patients.find((p) => p.id === input.patientId);
  if (!patient) throw new Error('Patient not found');

  const items: InvoiceItem[] = input.items.map((it, idx) => {
    const base = it.quantity * it.unitPrice;
    const gst = Math.round((base * it.gstPercent) / 100);
    return {
      ...it,
      id: `item-${Date.now()}-${idx}`,
      total: base + gst,
    };
  });

  const subtotal = items.reduce((s, it) => s + it.quantity * it.unitPrice, 0);
  const gstTotal = items.reduce(
    (s, it) => s + Math.round((it.quantity * it.unitPrice * it.gstPercent) / 100),
    0
  );
  const grandTotal = Math.max(0, subtotal + gstTotal - input.discount);
  const paidAmount = Math.min(grandTotal, Math.max(0, input.paidAmount));
  const dueAmount = Math.max(0, grandTotal - paidAmount);

  const status: InvoiceStatus =
    dueAmount === 0 ? 'Paid' : paidAmount > 0 ? 'Partial' : 'Due';

  const newInvoice: Invoice = {
    id: `inv-${Date.now()}`,
    invoiceNumber: `INV-SSMH-${String(26000 + state.invoices.length + 1)}`,
    patientId: patient.id,
    patientName: patient.name,
    patientUhid: patient.uhid,
    date: getRelativeDateISO(0),
    items,
    subtotal,
    discount: input.discount,
    gstTotal,
    grandTotal,
    paidAmount,
    dueAmount,
    status,
    paymentMode: input.paymentMode,
    paymentSplit: input.paymentSplit,
  };

  state.setInvoices([newInvoice, ...state.invoices]);
  return newInvoice;
}

export async function recordPayment(
  invoiceId: string,
  amount: number,
  paymentMode: 'Cash' | 'UPI' | 'Card' | 'Insurance'
): Promise<Invoice | undefined> {
  await simulateLatency();
  const state = useHmsStore.getState();
  let updated: Invoice | undefined;
  state.setInvoices(
    state.invoices.map((inv) => {
      if (inv.id === invoiceId) {
        const nextPaid = Math.min(inv.grandTotal, inv.paidAmount + amount);
        const nextDue = Math.max(0, inv.grandTotal - nextPaid);
        updated = {
          ...inv,
          paidAmount: nextPaid,
          dueAmount: nextDue,
          status: nextDue === 0 ? 'Paid' : nextPaid > 0 ? 'Partial' : 'Due',
          paymentMode,
        };
        return updated;
      }
      return inv;
    })
  );
  return updated;
}
