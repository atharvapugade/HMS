'use client';

import React, { useMemo, useState } from 'react';
import { BedDouble, CheckCircle2, LogOut, Sparkles, UserPlus } from 'lucide-react';
import { useHmsStore } from '@/lib/store/hmsStore';
import {
  admitPatientToBed,
  dischargeBed,
  updateBedStatus,
} from '@/lib/services';
import { formatDate, formatINR, getRelativeDateISO } from '@/lib/utils/format';
import { Bed, WardType } from '@/types';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { cn } from '@/lib/utils/cn';

const WARDS: WardType[] = ['General', 'Semi-private', 'Private', 'ICU'];

export default function IpdBedsPage() {
  const beds = useHmsStore((s) => s.beds);
  const patients = useHmsStore((s) => s.patients);
  const doctors = useHmsStore((s) => s.doctors);
  const addToast = useHmsStore((s) => s.addToast);

  const [wardFilter, setWardFilter] = useState<string>('All');
  const [admitBed, setAdmitBed] = useState<Bed | null>(null);
  const [dischargeTarget, setDischargeTarget] = useState<Bed | null>(null);

  // Admit form state
  const [patientId, setPatientId] = useState(patients[0]?.id || '');
  const [doctorId, setDoctorId] = useState(doctors[0]?.id || '');
  const [diagnosis, setDiagnosis] = useState('');
  const [expectedDischarge, setExpectedDischarge] = useState(
    getRelativeDateISO(3)
  );
  const [saving, setSaving] = useState(false);

  const summary = useMemo(() => {
    return {
      total: beds.length,
      available: beds.filter((b) => b.status === 'Available').length,
      occupied: beds.filter((b) => b.status === 'Occupied').length,
      cleaning: beds.filter((b) => b.status === 'Cleaning').length,
      reserved: beds.filter((b) => b.status === 'Reserved').length,
    };
  }, [beds]);

  const visibleWards = useMemo(
    () => (wardFilter === 'All' ? WARDS : WARDS.filter((w) => w === wardFilter)),
    [wardFilter]
  );

  const handleAdmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!admitBed || !patientId || !doctorId) return;
    setSaving(true);
    try {
      const updated = await admitPatientToBed(admitBed.id, {
        patientId,
        doctorId,
        diagnosis: diagnosis.trim() || 'Inpatient Observation',
        expectedDischarge,
      });
      addToast({
        title: `Patient admitted to ${admitBed.bedNumber}`,
        description: `${updated?.patientName} admitted under ${updated?.doctorName}.`,
        variant: 'success',
      });
      setAdmitBed(null);
      setDiagnosis('');
    } finally {
      setSaving(false);
    }
  };

  const handleDischarge = async () => {
    if (!dischargeTarget) return;
    const name = dischargeTarget.patientName;
    const bedNo = dischargeTarget.bedNumber;
    await dischargeBed(dischargeTarget.id);
    addToast({
      title: `Discharged from ${bedNo}`,
      description: `${name} discharged. Bed marked for Cleaning.`,
      variant: 'info',
    });
    setDischargeTarget(null);
  };

  const handleMarkClean = async (bed: Bed) => {
    await updateBedStatus(bed.id, 'Available');
    addToast({
      title: `${bed.bedNumber} is now Available`,
      variant: 'success',
    });
  };

  return (
    <div>
      <PageHeader
        title="IPD & Bed Management"
        subtitle={`${summary.occupied} of ${summary.total} beds occupied • ${summary.available} beds ready for admission`}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge label={`Available (${summary.available})`} tone="emerald" />
            <StatusBadge label={`Occupied (${summary.occupied})`} tone="red" />
            <StatusBadge label={`Cleaning (${summary.cleaning})`} tone="amber" />
            <StatusBadge label={`Reserved (${summary.reserved})`} tone="slate" />
          </div>
        }
      />

      {/* Ward Filter Tabs */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
        {['All', ...WARDS].map((w) => (
          <button
            key={w}
            type="button"
            onClick={() => setWardFilter(w)}
            className={cn(
              'px-4 py-2 rounded-[10px] text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap',
              wardFilter === w
                ? 'bg-[#0F766E] text-white border-[#0F766E]'
                : 'bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#F8FAFC]'
            )}
          >
            {w === 'All' ? 'All Wards (40)' : `${w} Ward`}
          </button>
        ))}
      </div>

      {/* Ward Grids */}
      <div className="space-y-8">
        {visibleWards.map((ward) => {
          const wardBeds = beds.filter((b) => b.ward === ward);
          const wardOccupied = wardBeds.filter(
            (b) => b.status === 'Occupied'
          ).length;

          return (
            <section key={ward} className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BedDouble className="h-4 w-4 text-[#0F766E]" />
                  <h2 className="text-base font-semibold text-[#0F172A]">
                    {ward} Ward
                  </h2>
                  <span className="text-xs text-[#64748B]">
                    ({wardOccupied}/{wardBeds.length} occupied •{' '}
                    {formatINR(wardBeds[0]?.dailyRate || 0)}/day)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
                {wardBeds.map((bed) => {
                  const cardBg =
                    bed.status === 'Available'
                      ? 'bg-white border-[#A7F3D0]'
                      : bed.status === 'Occupied'
                      ? 'bg-white border-[#FECACA]'
                      : bed.status === 'Cleaning'
                      ? 'bg-[#FFFBEB] border-[#FDE68A]'
                      : 'bg-[#F8FAFC] border-[#CBD5E1]';

                  return (
                    <div
                      key={bed.id}
                      className={cn(
                        'rounded-[12px] border p-4 flex flex-col justify-between gap-3 shadow-2xs transition-all',
                        cardBg
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#0F172A]">
                          {bed.bedNumber}
                        </span>
                        <StatusBadge label={bed.status} />
                      </div>

                      {bed.status === 'Occupied' ? (
                        <div className="space-y-1 text-xs">
                          <p className="font-semibold text-[#0F172A] truncate">
                            {bed.patientName}
                          </p>
                          <p className="text-[#64748B]">{bed.patientUhid}</p>
                          <p className="text-[#334155] truncate">
                            {bed.doctorName}
                          </p>
                          <p className="text-[#64748B] truncate">
                            {bed.diagnosis}
                          </p>
                          <p className="text-[11px] text-[#64748B]">
                            Admitted: {formatDate(bed.admittedAt)}
                          </p>
                        </div>
                      ) : bed.status === 'Available' ? (
                        <p className="text-xs text-[#047857] py-2">
                          Bed {bed.bedNumber} is free
                        </p>
                      ) : bed.status === 'Cleaning' ? (
                        <p className="text-xs text-[#B45309] py-2">
                          Sanitization in progress
                        </p>
                      ) : (
                        <p className="text-xs text-[#475569] py-2">
                          Reserved for upcoming OT/transfer
                        </p>
                      )}

                      <div className="pt-1">
                        {bed.status === 'Available' && (
                          <Button
                            size="sm"
                            className="w-full"
                            onClick={() => setAdmitBed(bed)}
                          >
                            <UserPlus className="h-3.5 w-3.5" />
                            Admit Patient
                          </Button>
                        )}
                        {bed.status === 'Occupied' && (
                          <Button
                            size="sm"
                            variant="secondary"
                            className="w-full"
                            onClick={() => setDischargeTarget(bed)}
                          >
                            <LogOut className="h-3.5 w-3.5 text-[#DC2626]" />
                            Discharge
                          </Button>
                        )}
                        {bed.status === 'Cleaning' && (
                          <Button
                            size="sm"
                            variant="secondary"
                            className="w-full"
                            onClick={() => handleMarkClean(bed)}
                          >
                            <Sparkles className="h-3.5 w-3.5 text-[#059669]" />
                            Mark Available
                          </Button>
                        )}
                        {bed.status === 'Reserved' && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="w-full"
                            onClick={() => handleMarkClean(bed)}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Release Bed
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Admit Patient Modal */}
      <Modal
        open={Boolean(admitBed)}
        onClose={() => setAdmitBed(null)}
        title={`Admit Patient to ${admitBed?.bedNumber}`}
        subtitle={`${admitBed?.ward} Ward • ${formatINR(
          admitBed?.dailyRate || 0
        )} / day`}
      >
        <form onSubmit={handleAdmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">
              Patient *
            </label>
            <select
              required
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

          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">
              Admitting Doctor *
            </label>
            <select
              required
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-[10px] bg-white"
            >
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.departmentName})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">
              Admission Diagnosis *
            </label>
            <input
              type="text"
              required
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              placeholder="e.g. Dengue fever with dehydration"
              className="w-full h-10 px-3.5 text-sm border border-[#E2E8F0] rounded-[10px]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">
              Expected Discharge Date
            </label>
            <input
              type="date"
              value={expectedDischarge}
              onChange={(e) => setExpectedDischarge(e.target.value)}
              className="w-full h-10 px-3.5 text-sm border border-[#E2E8F0] rounded-[10px]"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setAdmitBed(null)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Confirm Admission
            </Button>
          </div>
        </form>
      </Modal>

      {/* Discharge Confirm */}
      <ConfirmDialog
        open={Boolean(dischargeTarget)}
        onClose={() => setDischargeTarget(null)}
        title={`Discharge ${dischargeTarget?.patientName}?`}
        description={`This will discharge the patient from ${dischargeTarget?.bedNumber} and mark the bed for sanitization.`}
        confirmLabel="Discharge Patient"
        variant="warning"
        onConfirm={handleDischarge}
      />
    </div>
  );
}
