'use client';

import React, { useMemo, useState } from 'react';
import { PackagePlus, Pill, AlertTriangle } from 'lucide-react';
import { useHmsStore } from '@/lib/store/hmsStore';
import { addMedicineStock, dispenseMedicines } from '@/lib/services';
import { formatDate, formatINR, getRelativeDateISO } from '@/lib/utils/format';
import { Medicine } from '@/types';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

export default function PharmacyPage() {
  const medicines = useHmsStore((s) => s.medicines);
  const consultations = useHmsStore((s) => s.consultations);
  const addToast = useHmsStore((s) => s.addToast);

  const [filterMode, setFilterMode] = useState<'all' | 'low' | 'expiring'>('all');
  const [dispenseOpen, setDispenseOpen] = useState(false);
  const [purchaseOpen, setPurchaseOpen] = useState(false);

  // Dispense state
  const [selectedConsultId, setSelectedConsultId] = useState(
    consultations[0]?.id || ''
  );
  const [dispenseMedId, setDispenseMedId] = useState(medicines[0]?.id || '');
  const [dispenseQty, setDispenseQty] = useState('2');

  // Purchase state
  const [purchaseMedId, setPurchaseMedId] = useState(medicines[0]?.id || '');
  const [purchaseQty, setPurchaseQty] = useState('50');
  const [purchaseBatch, setPurchaseBatch] = useState('');
  const [purchaseExpiry, setPurchaseExpiry] = useState(getRelativeDateISO(365));

  const soonCutoff = getRelativeDateISO(60);

  const stats = useMemo(() => {
    const low = medicines.filter((m) => m.stock <= m.reorderLevel).length;
    const expiring = medicines.filter((m) => m.expiryDate <= soonCutoff).length;
    return { low, expiring };
  }, [medicines, soonCutoff]);

  const filtered = useMemo(() => {
    if (filterMode === 'low') {
      return medicines.filter((m) => m.stock <= m.reorderLevel);
    }
    if (filterMode === 'expiring') {
      return medicines.filter((m) => m.expiryDate <= soonCutoff);
    }
    return medicines;
  }, [medicines, filterMode, soonCutoff]);

  const handleDispenseRx = async (e: React.FormEvent) => {
    e.preventDefault();
    const consult = consultations.find((c) => c.id === selectedConsultId);
    if (consult && consult.prescriptions.length > 0) {
      const items = consult.prescriptions
        .filter((rx) => rx.medicineId)
        .map((rx) => ({
          medicineId: rx.medicineId!,
          quantity: Math.max(1, Math.ceil(rx.durationDays / 5)),
        }));
      if (items.length > 0) {
        await dispenseMedicines(items);
        addToast({
          title: 'Prescription dispensed',
          description: `${items.length} medicine(s) deducted for ${consult.patientName}.`,
          variant: 'success',
        });
        setDispenseOpen(false);
        return;
      }
    }
    // Fallback single medicine dispense
    await dispenseMedicines([
      { medicineId: dispenseMedId, quantity: Number(dispenseQty) || 1 },
    ]);
    addToast({
      title: 'Medicine dispensed',
      description: 'Pharmacy stock updated.',
      variant: 'success',
    });
    setDispenseOpen(false);
  };

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated = await addMedicineStock(
      purchaseMedId,
      Number(purchaseQty) || 10,
      purchaseBatch.trim() || undefined,
      purchaseExpiry
    );
    addToast({
      title: 'Stock added',
      description: `${updated?.name} now has ${updated?.stock} ${updated?.unit}(s).`,
      variant: 'success',
    });
    setPurchaseOpen(false);
    setPurchaseBatch('');
  };

  const columns: Column<Medicine>[] = [
    {
      key: 'name',
      header: 'Medicine',
      render: (m) => (
        <div>
          <p className="font-medium text-[#0F172A]">{m.name}</p>
          <p className="text-xs text-[#64748B]">
            {m.genericName} • {m.manufacturer}
          </p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (m) => <span className="text-xs text-[#334155]">{m.category}</span>,
    },
    {
      key: 'batch',
      header: 'Batch & Expiry',
      render: (m) => {
        const expiringSoon = m.expiryDate <= soonCutoff;
        return (
          <div className="text-xs">
            <p className="font-mono text-[#334155]">{m.batchNumber}</p>
            <p
              className={
                expiringSoon ? 'text-[#D97706] font-medium' : 'text-[#64748B]'
              }
            >
              Exp: {formatDate(m.expiryDate)}
            </p>
          </div>
        );
      },
    },
    {
      key: 'price',
      header: 'Rate',
      render: (m) => (
        <span className="text-xs font-medium text-[#0F172A] tabular-nums">
          {formatINR(m.unitPrice)} / {m.unit}
        </span>
      ),
    },
    {
      key: 'stock',
      header: 'Stock',
      render: (m) => {
        const isLow = m.stock <= m.reorderLevel;
        return (
          <StatusBadge
            label={`${m.stock} ${m.unit}s${isLow ? ' (Low)' : ''}`}
            tone={m.stock === 0 ? 'red' : isLow ? 'amber' : 'emerald'}
          />
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader
        title="Pharmacy & Inventory"
        subtitle={`${medicines.length} SKUs • ${stats.low} low stock • ${stats.expiring} expiring within 60 days`}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              onClick={() => setPurchaseOpen(true)}
            >
              <PackagePlus className="h-4 w-4 text-[#0F766E]" />
              Purchase Entry
            </Button>
            <Button onClick={() => setDispenseOpen(true)}>
              <Pill className="h-4 w-4" />
              Dispense Rx
            </Button>
          </div>
        }
      />

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(m) => m.id}
        searchPlaceholder="Search medicine, generic, or batch..."
        searchFilter={(m, q) =>
          m.name.toLowerCase().includes(q) ||
          m.genericName.toLowerCase().includes(q) ||
          m.batchNumber.toLowerCase().includes(q)
        }
        toolbarExtra={
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant={filterMode === 'all' ? 'primary' : 'secondary'}
              onClick={() => setFilterMode('all')}
            >
              All ({medicines.length})
            </Button>
            <Button
              size="sm"
              variant={filterMode === 'low' ? 'warning' : 'secondary'}
              onClick={() => setFilterMode('low')}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Low Stock ({stats.low})
            </Button>
            <Button
              size="sm"
              variant={filterMode === 'expiring' ? 'warning' : 'secondary'}
              onClick={() => setFilterMode('expiring')}
            >
              Expiring Soon ({stats.expiring})
            </Button>
          </div>
        }
      />

      {/* Dispense Modal */}
      <Modal
        open={dispenseOpen}
        onClose={() => setDispenseOpen(false)}
        title="Dispense Medicines"
        subtitle="Dispense against a recent doctor prescription or select an item directly"
      >
        <form onSubmit={handleDispenseRx} className="space-y-4">
          {consultations.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                Select Consultation Prescription
              </label>
              <select
                value={selectedConsultId}
                onChange={(e) => setSelectedConsultId(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-[10px] bg-white"
              >
                {consultations.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.patientName} ({c.patientUhid}) — {c.prescriptions.length}{' '}
                    meds
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="border-t border-[#E2E8F0] pt-3">
            <p className="text-xs text-[#64748B] mb-2">
              Or counter-sale / manual item:
            </p>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={dispenseMedId}
                onChange={(e) => setDispenseMedId(e.target.value)}
                className="col-span-2 h-9 px-2.5 text-xs border border-[#E2E8F0] rounded-lg bg-white"
              >
                {medicines.slice(0, 30).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} (Stock: {m.stock})
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                value={dispenseQty}
                onChange={(e) => setDispenseQty(e.target.value)}
                className="h-9 px-2.5 text-xs border border-[#E2E8F0] rounded-lg"
                placeholder="Qty"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setDispenseOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Confirm Dispense</Button>
          </div>
        </form>
      </Modal>

      {/* Purchase Entry Modal */}
      <Modal
        open={purchaseOpen}
        onClose={() => setPurchaseOpen(false)}
        title="Pharmacy Purchase Entry"
        subtitle="Add incoming supplier stock to inventory"
      >
        <form onSubmit={handlePurchase} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">
              Medicine *
            </label>
            <select
              value={purchaseMedId}
              onChange={(e) => setPurchaseMedId(e.target.value)}
              className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-[10px] bg-white"
            >
              {medicines.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} (Current: {m.stock})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                Qty Added *
              </label>
              <input
                type="number"
                min={1}
                required
                value={purchaseQty}
                onChange={(e) => setPurchaseQty(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-[10px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                New Batch #
              </label>
              <input
                type="text"
                value={purchaseBatch}
                onChange={(e) => setPurchaseBatch(e.target.value)}
                placeholder="B26Z991"
                className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-[10px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                Expiry Date
              </label>
              <input
                type="date"
                value={purchaseExpiry}
                onChange={(e) => setPurchaseExpiry(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-[10px]"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setPurchaseOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Add to Stock</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
