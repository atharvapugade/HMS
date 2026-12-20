'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CalendarPlus, Check, Play, XCircle, Stethoscope } from 'lucide-react';
import { useHmsStore } from '@/lib/store/hmsStore';
import {
  createAppointment,
  getAppointments,
  updateAppointmentStatus,
} from '@/lib/services';
import { formatDate, getRelativeDateISO } from '@/lib/utils/format';
import { Appointment, AppointmentStatus, AppointmentType } from '@/types';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

const SLOTS = [
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '12:30 PM',
  '05:30 PM',
  '06:00 PM',
  '06:30 PM',
  '07:00 PM',
  '07:30 PM',
];

function AppointmentsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookForParam = searchParams.get('bookFor');

  const appointments = useHmsStore((s) => s.appointments);
  const patients = useHmsStore((s) => s.patients);
  const doctors = useHmsStore((s) => s.doctors);
  const addToast = useHmsStore((s) => s.addToast);

  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(getRelativeDateISO(0));
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [modalOpen, setModalOpen] = useState(Boolean(bookForParam));
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);

  // Booking form state
  const [patientId, setPatientId] = useState(
    bookForParam || patients[0]?.id || ''
  );
  const [doctorId, setDoctorId] = useState(doctors[0]?.id || '');
  const [bookDate, setBookDate] = useState(getRelativeDateISO(0));
  const [slot, setSlot] = useState('10:30 AM');
  const [type, setType] = useState<AppointmentType>('New');
  const [complaint, setComplaint] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getAppointments().finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return appointments
      .filter((a) => (!selectedDate ? true : a.date === selectedDate))
      .filter((a) =>
        statusFilter === 'All' ? true : a.status === statusFilter
      )
      .sort((a, b) => a.tokenNumber - b.tokenNumber);
  }, [appointments, selectedDate, statusFilter]);

  const handleStatusChange = async (
    apt: Appointment,
    nextStatus: AppointmentStatus
  ) => {
    await updateAppointmentStatus(apt.id, nextStatus);
    addToast({
      title: `Token #${apt.tokenNumber} updated`,
      description: `${apt.patientName} is now ${nextStatus}.`,
      variant: 'success',
    });
  };

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !doctorId) return;
    setSaving(true);
    try {
      const created = await createAppointment({
        patientId,
        doctorId,
        date: bookDate,
        slot,
        type,
        chiefComplaint: complaint.trim() || undefined,
      });
      addToast({
        title: 'Appointment booked',
        description: `Token #${created.tokenNumber} assigned to ${created.patientName}.`,
        variant: 'success',
      });
      setSelectedDate(bookDate);
      setModalOpen(false);
      setComplaint('');
    } finally {
      setSaving(false);
    }
  };

  const columns: Column<Appointment>[] = [
    {
      key: 'token',
      header: 'Token',
      render: (a) => (
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0FDFA] border border-[#CCFBF1] text-xs font-bold text-[#0F766E]">
          #{a.tokenNumber}
        </span>
      ),
    },
    {
      key: 'patient',
      header: 'Patient',
      render: (a) => (
        <div>
          <p className="font-medium text-[#0F172A]">{a.patientName}</p>
          <p className="text-xs text-[#64748B]">
            {a.patientUhid} • {a.patientPhone}
          </p>
        </div>
      ),
    },
    {
      key: 'doctor',
      header: 'Doctor & Dept',
      render: (a) => (
        <div>
          <p className="font-medium text-[#334155]">{a.doctorName}</p>
          <p className="text-xs text-[#64748B]">{a.departmentName}</p>
        </div>
      ),
    },
    {
      key: 'slot',
      header: 'Slot & Type',
      render: (a) => (
        <div>
          <p className="text-xs font-medium text-[#0F172A]">{a.slot}</p>
          <p className="text-[11px] text-[#64748B]">{a.type}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (a) => <StatusBadge label={a.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (a) => (
        <div
          className="flex items-center gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          {a.status === 'Booked' && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => handleStatusChange(a, 'Checked-in')}
            >
              <Check className="h-3.5 w-3.5 text-[#0F766E]" />
              Check in
            </Button>
          )}
          {a.status === 'Checked-in' && (
            <Button
              size="sm"
              onClick={() => handleStatusChange(a, 'In consultation')}
            >
              <Play className="h-3.5 w-3.5" />
              Start
            </Button>
          )}
          {a.status === 'In consultation' && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => router.push(`/consultation?apt=${a.id}`)}
            >
              <Stethoscope className="h-3.5 w-3.5 text-[#0F766E]" />
              Consult
            </Button>
          )}
          {(a.status === 'Booked' || a.status === 'Checked-in') && (
            <button
              type="button"
              onClick={() => setCancelTarget(a)}
              title="Cancel appointment"
              className="h-8 w-8 rounded-lg flex items-center justify-center text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer"
            >
              <XCircle className="h-4 w-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Appointments"
        subtitle={`OPD Schedule for ${
          selectedDate ? formatDate(selectedDate) : 'All Dates'
        }`}
        actions={
          <Button onClick={() => setModalOpen(true)}>
            <CalendarPlus className="h-4 w-4" />
            Book Appointment
          </Button>
        }
      />

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(a) => a.id}
        loading={loading}
        searchPlaceholder="Search patient, UHID, or doctor..."
        searchFilter={(a, q) =>
          a.patientName.toLowerCase().includes(q) ||
          a.patientUhid.toLowerCase().includes(q) ||
          a.doctorName.toLowerCase().includes(q)
        }
        toolbarExtra={
          <div className="flex items-center gap-2 flex-wrap">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="h-9 px-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[#0F172A] focus:outline-none focus:border-[#0F766E]"
            />
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedDate(getRelativeDateISO(0))}
            >
              Today
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedDate('')}
            >
              All Days
            </Button>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 px-3 text-xs font-medium bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[#0F172A]"
            >
              <option value="All">All Statuses</option>
              <option value="Booked">Booked</option>
              <option value="Checked-in">Checked-in</option>
              <option value="In consultation">In consultation</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        }
      />

      {/* Book Appointment Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Book OPD Appointment"
        subtitle="Token number will be assigned automatically for the selected day"
      >
        <form onSubmit={handleBook} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">
              Patient *
            </label>
            <select
              required
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-[10px] bg-white focus:outline-none focus:border-[#0F766E]"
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
              Doctor & Department *
            </label>
            <select
              required
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-[10px] bg-white focus:outline-none focus:border-[#0F766E]"
            >
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} — {d.departmentName} (₹{d.opdFee})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                Date *
              </label>
              <input
                type="date"
                required
                value={bookDate}
                onChange={(e) => setBookDate(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-[10px] focus:outline-none focus:border-[#0F766E]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                Time Slot *
              </label>
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-[10px] bg-white focus:outline-none focus:border-[#0F766E]"
              >
                {SLOTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                Visit Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as AppointmentType)}
                className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-[10px] bg-white focus:outline-none focus:border-[#0F766E]"
              >
                <option value="New">New</option>
                <option value="Follow-up">Follow-up</option>
                <option value="Emergency">Emergency</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">
              Chief Complaint (Optional)
            </label>
            <input
              type="text"
              value={complaint}
              onChange={(e) => setComplaint(e.target.value)}
              placeholder="e.g. Fever since 2 days, routine BP check"
              className="w-full h-10 px-3.5 text-sm border border-[#E2E8F0] rounded-[10px] focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2.5">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Confirm Booking
            </Button>
          </div>
        </form>
      </Modal>

      {/* Cancel Confirm */}
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel Appointment?"
        description={`Are you sure you want to cancel Token #${cancelTarget?.tokenNumber} for ${cancelTarget?.patientName}?`}
        confirmLabel="Cancel Appointment"
        onConfirm={async () => {
          if (cancelTarget) {
            await handleStatusChange(cancelTarget, 'Cancelled');
            setCancelTarget(null);
          }
        }}
      />
    </div>
  );
}

export default function AppointmentsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-[#64748B]">Loading appointments...</div>
      }
    >
      <AppointmentsContent />
    </Suspense>
  );
}
