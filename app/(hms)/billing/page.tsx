'use client';

import React, { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Plus, Printer, Trash2, IndianRupee } from 'lucide-react';
import { useHmsStore } from '@/lib/store/hmsStore';
import { createInvoice, recordPayment } from '@/lib/services';
import { formatDate, formatINR } from '@/lib/utils/format';
import { Invoice, InvoiceCategory, InvoiceItem } from '@/types';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

function BillingContent() {
  const searchParams = useSearchParams();
  const patientParam = searchParams.get('patient');

  const invoices = useHmsStore((s) => s.invoices);
  const patients = useHmsStore((s) => s.patients);
  const settings = useHmsStore((s) => s.settings);
  const addToast = useHmsStore((s) => s.addToast);

  const [statusFilter, setStatusFilter] = useState('All');
  const [createOpen, setCreateOpen] = useState(Boolean(patientParam));
  const [printInvoice, setPrintInvoice] = useState<Invoice | null>(null);
  const [payTarget, setPayTarget] = useState<Invoice | null>(null);

  // Create Invoice Form
  const [patientId, setPatientId] = useState(
    patientParam || patients[0]?.id || ''
  );
  const [items, setItems] = useState<Omit<InvoiceItem, 'id' | 'total'>[]>([
    {
      description: 'OPD Consultation Charges',
      category: 'Consultation',
      quantity: 1,
      unitPrice: 500,
      gstPercent: 0,
    },
  ]);
  const [discount, setDiscount] = useState(0);
  const [paymentMode, setPaymentMode] = useState<
    'Cash' | 'UPI' | 'Card' | 'Insurance' | 'Split'
  >('UPI');
  const [paidAmount, setPaidAmount] = useState<string>('');
  const [saving, setSaving] = useState(false);

  // Record Payment modal state
  const [payAmount, setPayAmount] = useState('');
  const [payMode, setPayMode] = useState<'Cash' | 'UPI' | 'Card' | 'Insurance'>(
    'UPI'
  );

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return invoices;
    return invoices.filter((i) => i.status === statusFilter);
  }, [invoices, statusFilter]);

  const draftTotals = useMemo(() => {
    const sub = items.reduce((s, it) => s + it.quantity * it.unitPrice, 0);
    const gst = items.reduce(
      (s, it) => s + Math.round((it.quantity * it.unitPrice * it.gstPercent) / 100),
      0
    );
    const grand = Math.max(0, sub + gst - discount);
    return { sub, gst, grand };
  }, [items, discount]);

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      {
        description: 'Diagnostic Lab Test',
        category: 'Lab',
        quantity: 1,
        unitPrice: 450,
        gstPercent: 0,
      },
    ]);
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || items.length === 0) return;
    setSaving(true);
    try {
      const paid =
        paidAmount === '' ? draftTotals.grand : Number(paidAmount) || 0;
      const created = await createInvoice({
        patientId,
        items,
        discount,
        paidAmount: paid,
        paymentMode,
      });
      addToast({
        title: `Invoice ${created.invoiceNumber} created`,
        description: `Total ${formatINR(created.grandTotal)} • Status: ${created.status}`,
        variant: 'success',
      });
      setCreateOpen(false);
      setPrintInvoice(created);
    } finally {
      setSaving(false);
    }
  };

  const handleRecordPay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payTarget) return;
    const amt = Number(payAmount) || 0;
    if (amt <= 0) return;
    const updated = await recordPayment(payTarget.id, amt, payMode);
    addToast({
      title: 'Payment recorded',
      description: `${formatINR(amt)} received via ${payMode}. Status: ${updated?.status}`,
      variant: 'success',
    });
    setPayTarget(null);
    setPayAmount('');
  };

  const columns: Column<Invoice>[] = [
    {
      key: 'number',
      header: 'Invoice #',
      render: (inv) => (
        <span className="font-mono text-xs font-semibold text-[#0F766E]">
          {inv.invoiceNumber}
        </span>
      ),
    },
    {
      key: 'patient',
      header: 'Patient',
      render: (inv) => (
        <div>
          <p className="font-medium text-[#0F172A]">{inv.patientName}</p>
          <p className="text-xs text-[#64748B]">{inv.patientUhid}</p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      render: (inv) => (
        <span className="text-xs text-[#64748B]">{formatDate(inv.date)}</span>
      ),
    },
    {
      key: 'total',
      header: 'Total (GST incl.)',
      render: (inv) => (
        <span className="font-semibold text-[#0F172A] tabular-nums">
          {formatINR(inv.grandTotal)}
        </span>
      ),
    },
    {
      key: 'paid',
      header: 'Paid / Due',
      render: (inv) => (
        <div className="text-xs tabular-nums">
          <p className="text-[#059669] font-medium">
            Paid: {formatINR(inv.paidAmount)}
          </p>
          {inv.dueAmount > 0 && (
            <p className="text-[#DC2626]">Due: {formatINR(inv.dueAmount)}</p>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (inv) => <StatusBadge label={inv.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (inv) => (
        <div className="flex items-center gap-1.5">
          {inv.dueAmount > 0 && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setPayTarget(inv);
                setPayAmount(String(inv.dueAmount));
              }}
            >
              <IndianRupee className="h-3.5 w-3.5 text-[#0F766E]" />
              Collect
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setPrintInvoice(inv)}
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Billing & Invoices"
        subtitle="GST-compliant billing with Cash, UPI, Card, Insurance & Split payments"
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Create Invoice
          </Button>
        }
      />

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(inv) => inv.id}
        searchPlaceholder="Search invoice # or patient name..."
        searchFilter={(inv, q) =>
          inv.invoiceNumber.toLowerCase().includes(q) ||
          inv.patientName.toLowerCase().includes(q) ||
          inv.patientUhid.toLowerCase().includes(q)
        }
        toolbarExtra={
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 px-3 text-xs font-medium bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px]"
          >
            <option value="All">All Bills</option>
            <option value="Paid">Paid</option>
            <option value="Partial">Partial</option>
            <option value="Due">Due</option>
          </select>
        }
      />

      {/* Create Invoice Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New Invoice"
        size="lg"
      >
        <form onSubmit={handleCreateInvoice} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">
              Patient *
            </label>
            <select
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-[10px] bg-white"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.uhid})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#334155]">
                Line Items
              </span>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={handleAddItem}
              >
                <Plus className="h-3.5 w-3.5" />
                Add Item
              </Button>
            </div>

            {items.map((item, idx) => (
              <div
                key={idx}
                className="grid grid-cols-12 gap-2 items-center bg-[#F8FAFC] p-2.5 rounded-lg border border-[#E2E8F0]"
              >
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((it, i) =>
                        i === idx ? { ...it, description: e.target.value } : it
                      )
                    )
                  }
                  placeholder="Description"
                  className="col-span-4 h-8 px-2 text-xs bg-white border border-[#E2E8F0] rounded-md"
                />
                <select
                  value={item.category}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((it, i) =>
                        i === idx
                          ? {
                              ...it,
                              category: e.target.value as InvoiceCategory,
                            }
                          : it
                      )
                    )
                  }
                  className="col-span-2 h-8 px-1.5 text-xs bg-white border border-[#E2E8F0] rounded-md"
                >
                  <option value="Consultation">Consult</option>
                  <option value="Procedure">Procedure</option>
                  <option value="Medicine">Medicine</option>
                  <option value="Room">Room</option>
                  <option value="Lab">Lab</option>
                </select>
                <input
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((it, i) =>
                        i === idx
                          ? { ...it, quantity: Number(e.target.value) || 1 }
                          : it
                      )
                    )
                  }
                  className="col-span-2 h-8 px-2 text-xs bg-white border border-[#E2E8F0] rounded-md"
                  title="Qty"
                />
                <input
                  type="number"
                  min={0}
                  value={item.unitPrice}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((it, i) =>
                        i === idx
                          ? { ...it, unitPrice: Number(e.target.value) || 0 }
                          : it
                      )
                    )
                  }
                  className="col-span-2 h-8 px-2 text-xs bg-white border border-[#E2E8F0] rounded-md"
                  title="Rate ₹"
                />
                <select
                  value={item.gstPercent}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((it, i) =>
                        i === idx
                          ? { ...it, gstPercent: Number(e.target.value) }
                          : it
                      )
                    )
                  }
                  className="col-span-1 h-8 px-1 text-xs bg-white border border-[#E2E8F0] rounded-md"
                  title="GST %"
                >
                  <option value={0}>0%</option>
                  <option value={5}>5%</option>
                  <option value={12}>12%</option>
                  <option value={18}>18%</option>
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setItems((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="col-span-1 flex justify-center text-[#94A3B8] hover:text-[#DC2626] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1">
                Discount (₹)
              </label>
              <input
                type="number"
                min={0}
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value) || 0)}
                className="w-full h-9 px-3 text-sm border border-[#E2E8F0] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1">
                Payment Mode
              </label>
              <select
                value={paymentMode}
                onChange={(e) =>
                  setPaymentMode(
                    e.target.value as
                      | 'Cash'
                      | 'UPI'
                      | 'Card'
                      | 'Insurance'
                      | 'Split'
                  )
                }
                className="w-full h-9 px-3 text-sm border border-[#E2E8F0] rounded-lg bg-white"
              >
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="Insurance">Insurance / TPA</option>
                <option value="Split">Split (Cash + UPI)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1">
                Amount Paid Now (₹)
              </label>
              <input
                type="number"
                min={0}
                placeholder={String(draftTotals.grand)}
                value={paidAmount}
                onChange={(e) => setPaidAmount(e.target.value)}
                className="w-full h-9 px-3 text-sm border border-[#E2E8F0] rounded-lg"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-[10px] bg-[#F0FDFA] border border-[#CCFBF1] flex flex-wrap justify-between items-center text-sm">
            <div className="text-xs text-[#334155]">
              Subtotal: {formatINR(draftTotals.sub)} • GST:{' '}
              {formatINR(draftTotals.gst)} • Discount: {formatINR(discount)}
            </div>
            <div className="font-bold text-base text-[#0F766E]">
              Grand Total: {formatINR(draftTotals.grand)}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Generate Invoice
            </Button>
          </div>
        </form>
      </Modal>

      {/* Collect Payment Modal */}
      <Modal
        open={Boolean(payTarget)}
        onClose={() => setPayTarget(null)}
        title={`Collect Due — ${payTarget?.invoiceNumber}`}
        subtitle={`Outstanding balance: ${formatINR(payTarget?.dueAmount || 0)}`}
        size="sm"
      >
        <form onSubmit={handleRecordPay} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">
              Amount Received (₹)
            </label>
            <input
              type="number"
              min={1}
              max={payTarget?.dueAmount}
              required
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-[10px]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">
              Payment Mode
            </label>
            <select
              value={payMode}
              onChange={(e) =>
                setPayMode(
                  e.target.value as 'Cash' | 'UPI' | 'Card' | 'Insurance'
                )
              }
              className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-[10px] bg-white"
            >
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Card">Card</option>
              <option value="Insurance">Insurance</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setPayTarget(null)}
            >
              Cancel
            </Button>
            <Button type="submit">Record Payment</Button>
          </div>
        </form>
      </Modal>

      {/* Printable Invoice Modal */}
      <Modal
        open={Boolean(printInvoice)}
        onClose={() => setPrintInvoice(null)}
        title="Tax Invoice Preview"
        size="lg"
      >
        {printInvoice && (
          <div className="print-sheet bg-white p-6 border border-[#E2E8F0] rounded-lg space-y-5 text-xs">
            <div className="border-b-2 border-[#0F766E] pb-4 flex justify-between items-start">
              <div>
                <h2 className="text-lg font-bold text-[#0F766E]">
                  {settings.name}
                </h2>
                <p className="text-[#64748B]">
                  {settings.address}, {settings.city} - {settings.pincode}
                </p>
                <p className="text-[#64748B]">
                  GSTIN: {settings.gstin} • Phone: {settings.phone}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-sm text-[#0F172A]">TAX INVOICE</p>
                <p className="font-mono font-semibold text-[#0F766E]">
                  {printInvoice.invoiceNumber}
                </p>
                <p className="text-[#64748B]">
                  Date: {formatDate(printInvoice.date)}
                </p>
              </div>
            </div>

            <div className="flex justify-between bg-[#F8FAFC] p-3 rounded-lg">
              <div>
                <span className="text-[#64748B]">Billed To: </span>
                <strong className="text-[#0F172A]">
                  {printInvoice.patientName}
                </strong>{' '}
                ({printInvoice.patientUhid})
              </div>
              <div>
                <span className="text-[#64748B]">Payment Mode: </span>
                <strong>{printInvoice.paymentMode}</strong>
              </div>
            </div>

            <table className="w-full text-left border border-[#E2E8F0]">
              <thead className="bg-[#F8FAFC]">
                <tr>
                  <th className="p-2 border-b">Description</th>
                  <th className="p-2 border-b">Category</th>
                  <th className="p-2 border-b text-right">Qty</th>
                  <th className="p-2 border-b text-right">Rate</th>
                  <th className="p-2 border-b text-right">GST</th>
                  <th className="p-2 border-b text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {printInvoice.items.map((it) => (
                  <tr key={it.id} className="border-b">
                    <td className="p-2 font-medium">{it.description}</td>
                    <td className="p-2">{it.category}</td>
                    <td className="p-2 text-right">{it.quantity}</td>
                    <td className="p-2 text-right">
                      {formatINR(it.unitPrice)}
                    </td>
                    <td className="p-2 text-right">{it.gstPercent}%</td>
                    <td className="p-2 text-right font-medium">
                      {formatINR(it.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-end">
              <div className="w-64 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Subtotal</span>
                  <span>{formatINR(printInvoice.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">GST Total</span>
                  <span>{formatINR(printInvoice.gstTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Discount</span>
                  <span>-{formatINR(printInvoice.discount)}</span>
                </div>
                <div className="flex justify-between font-bold text-sm border-t pt-1.5 text-[#0F172A]">
                  <span>Grand Total</span>
                  <span>{formatINR(printInvoice.grandTotal)}</span>
                </div>
                <div className="flex justify-between text-[#059669]">
                  <span>Paid Amount</span>
                  <span>{formatINR(printInvoice.paidAmount)}</span>
                </div>
                {printInvoice.dueAmount > 0 && (
                  <div className="flex justify-between text-[#DC2626] font-semibold">
                    <span>Balance Due</span>
                    <span>{formatINR(printInvoice.dueAmount)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="mt-4 flex justify-end gap-2 no-print">
          <Button variant="secondary" onClick={() => setPrintInvoice(null)}>
            Close
          </Button>
          <Button onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print Invoice
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export default function BillingPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-[#64748B]">Loading billing...</div>
      }
    >
      <BillingContent />
    </Suspense>
  );
}
