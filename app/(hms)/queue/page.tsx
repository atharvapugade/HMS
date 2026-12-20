'use client';

import React, { useMemo, useState } from 'react';
import { Monitor, Minimize2, ArrowRight, Stethoscope } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useHmsStore } from '@/lib/store/hmsStore';
import { updateAppointmentStatus } from '@/lib/services';
import { getRelativeDateISO } from '@/lib/utils/format';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';

export default function OpdQueuePage() {
  const router = useRouter();
  const [tvMode, setTvMode] = useState(false);

  const appointments = useHmsStore((s) => s.appointments);
  const doctors = useHmsStore((s) => s.doctors);
  const settings = useHmsStore((s) => s.settings);
  const addToast = useHmsStore((s) => s.addToast);

  const today = getRelativeDateISO(0);

  const doctorQueues = useMemo(() => {
    return doctors
      .map((doc) => {
        const todays = appointments
          .filter(
            (a) =>
              a.date === today &&
              a.doctorId === doc.id &&
              a.status !== 'Cancelled'
          )
          .sort((a, b) => a.tokenNumber - b.tokenNumber);

        const inConsult = todays.find((a) => a.status === 'In consultation');
        const waiting = todays.filter((a) => a.status === 'Checked-in');
        const booked = todays.filter((a) => a.status === 'Booked');

        return {
          doctor: doc,
          inConsult,
          waiting,
          booked,
          hasActivity: todays.length > 0,
        };
      })
      .filter((q) => q.hasActivity);
  }, [appointments, doctors, today]);

  const handleCallNext = async (doctorId: string) => {
    const q = doctorQueues.find((item) => item.doctor.id === doctorId);
    if (!q) return;

    if (q.inConsult) {
      await updateAppointmentStatus(q.inConsult.id, 'Completed');
    }
    const nextPatient = q.waiting[0];
    if (nextPatient) {
      await updateAppointmentStatus(nextPatient.id, 'In consultation');
      addToast({
        title: `Calling Token #${nextPatient.tokenNumber}`,
        description: `${nextPatient.patientName} → ${q.doctor.roomNumber}`,
        variant: 'info',
      });
    } else if (q.inConsult) {
      addToast({
        title: `Token #${q.inConsult.tokenNumber} completed`,
        description: `No more checked-in patients waiting for ${q.doctor.name}.`,
        variant: 'success',
      });
    }
  };

  if (tvMode) {
    return (
      <div className="fixed inset-0 z-50 bg-[#0F172A] text-white p-6 sm:p-10 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between border-b border-slate-700 pb-5 mb-8">
            <div>
              <p className="text-xs uppercase tracking-widest text-teal-400 font-semibold">
                OPD Waiting Room Display
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold mt-1">
                {settings.name}
              </h1>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setTvMode(false)}
            >
              <Minimize2 className="h-4 w-4" />
              Exit Display Mode
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctorQueues.map(({ doctor, inConsult, waiting }) => (
              <div
                key={doctor.id}
                className="rounded-[14px] bg-slate-800/90 border border-slate-700 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
                      {doctor.roomNumber}
                    </span>
                    <span className="text-xs text-slate-400">
                      {doctor.departmentName}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold mt-3">{doctor.name}</h2>
                </div>

                <div className="my-6 p-4 rounded-xl bg-teal-950/70 border border-teal-700/60">
                  <p className="text-xs uppercase tracking-wider text-teal-300">
                    Now Serving
                  </p>
                  {inConsult ? (
                    <div className="mt-1 flex items-baseline justify-between">
                      <span className="text-4xl font-bold text-white">
                        #{inConsult.tokenNumber}
                      </span>
                      <span className="text-base font-medium text-teal-100 truncate ml-3">
                        {inConsult.patientName}
                      </span>
                    </div>
                  ) : (
                    <p className="mt-1 text-lg text-slate-400">
                      Ready for next token
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-xs text-slate-400 mb-2">
                    Waiting ({waiting.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {waiting.length === 0 ? (
                      <span className="text-xs text-slate-500">
                        Queue empty
                      </span>
                    ) : (
                      waiting.slice(0, 4).map((w) => (
                        <span
                          key={w.id}
                          className="px-3 py-1 rounded-lg bg-slate-700 text-sm font-semibold text-slate-100"
                        >
                          #{w.tokenNumber}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="OPD Queue & Token Display"
        subtitle="Doctor-wise live patient tokens for today"
        actions={
          <Button variant="secondary" onClick={() => setTvMode(true)}>
            <Monitor className="h-4 w-4 text-[#0F766E]" />
            Waiting Room Display Mode
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {doctorQueues.map(({ doctor, inConsult, waiting, booked }) => (
          <Card key={doctor.id} className="flex flex-col">
            <CardHeader>
              <div className="min-w-0">
                <CardTitle className="truncate">{doctor.name}</CardTitle>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {doctor.departmentName} • Room {doctor.roomNumber}
                </p>
              </div>
              <StatusBadge label={doctor.status} />
            </CardHeader>

            <CardContent className="flex-1 flex flex-col justify-between gap-4">
              {/* Current Token */}
              <div className="p-3.5 rounded-[10px] bg-[#F0FDFA] border border-[#CCFBF1]">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0F766E]">
                    In Consultation
                  </span>
                  {inConsult && (
                    <button
                      type="button"
                      onClick={() =>
                        router.push(`/consultation?apt=${inConsult.id}`)
                      }
                      className="text-xs font-medium text-[#0F766E] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Stethoscope className="h-3.5 w-3.5" />
                      Open Rx
                    </button>
                  )}
                </div>
                {inConsult ? (
                  <div className="mt-1.5 flex items-center gap-3">
                    <span className="text-2xl font-bold text-[#0F766E]">
                      #{inConsult.tokenNumber}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F172A] truncate">
                        {inConsult.patientName}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {inConsult.patientUhid}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-1.5 text-xs text-[#64748B]">
                    No patient inside cabin
                  </p>
                )}
              </div>

              {/* Waiting List */}
              <div>
                <p className="text-xs font-semibold text-[#334155] mb-2">
                  Checked-in & Waiting ({waiting.length})
                </p>
                {waiting.length === 0 ? (
                  <p className="text-xs text-[#64748B] py-2">
                    No checked-in patients waiting.
                    {booked.length > 0 && ` (${booked.length} booked)`}
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {waiting.map((w) => (
                      <li
                        key={w.id}
                        className="flex items-center justify-between text-xs p-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-bold text-[#0F766E]">
                            #{w.tokenNumber}
                          </span>
                          <span className="font-medium text-[#0F172A] truncate">
                            {w.patientName}
                          </span>
                        </div>
                        <span className="text-[#64748B] shrink-0">
                          {w.slot}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <Button
                className="w-full"
                disabled={waiting.length === 0 && !inConsult}
                onClick={() => handleCallNext(doctor.id)}
              >
                {waiting.length > 0
                  ? `Call Next (#${waiting[0].tokenNumber})`
                  : 'Mark Current Complete'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
