'use client';

import React, { useMemo, useState } from 'react';
import { Download, IndianRupee, Users, Stethoscope } from 'lucide-react';
import { useHmsStore } from '@/lib/store/hmsStore';
import { formatINR, getRelativeDateISO } from '@/lib/utils/format';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function ReportsPage() {
  const invoices = useHmsStore((s) => s.invoices);
  const appointments = useHmsStore((s) => s.appointments);
  const doctors = useHmsStore((s) => s.doctors);
  const addToast = useHmsStore((s) => s.addToast);

  const [fromDate, setFromDate] = useState(getRelativeDateISO(-6));
  const [toDate, setToDate] = useState(getRelativeDateISO(0));

  const collectionStats = useMemo(() => {
    const inRange = invoices.filter(
      (i) => i.date >= fromDate && i.date <= toDate
    );
    const totalBilled = inRange.reduce((s, i) => s + i.grandTotal, 0);
    const totalCollected = inRange.reduce((s, i) => s + i.paidAmount, 0);
    const totalDue = inRange.reduce((s, i) => s + i.dueAmount, 0);
    const byMode = {
      UPI: inRange
        .filter((i) => i.paymentMode === 'UPI')
        .reduce((s, i) => s + i.paidAmount, 0),
      Cash: inRange
        .filter((i) => i.paymentMode === 'Cash')
        .reduce((s, i) => s + i.paidAmount, 0),
      Card: inRange
        .filter((i) => i.paymentMode === 'Card')
        .reduce((s, i) => s + i.paidAmount, 0),
      Insurance: inRange
        .filter((i) => i.paymentMode === 'Insurance')
        .reduce((s, i) => s + i.paidAmount, 0),
    };
    return { count: inRange.length, totalBilled, totalCollected, totalDue, byMode };
  }, [invoices, fromDate, toDate]);

  const deptOpd = useMemo(() => {
    const map = new Map<string, number>();
    appointments
      .filter(
        (a) =>
          a.date >= fromDate && a.date <= toDate && a.status !== 'Cancelled'
      )
      .forEach((a) => {
        map.set(a.departmentName, (map.get(a.departmentName) || 0) + 1);
      });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [appointments, fromDate, toDate]);

  const doctorRevenue = useMemo(() => {
    return doctors
      .map((doc) => {
        const visits = appointments.filter(
          (a) =>
            a.doctorId === doc.id &&
            a.date >= fromDate &&
            a.date <= toDate &&
            a.status !== 'Cancelled'
        ).length;
        return {
          name: doc.name,
          dept: doc.departmentName,
          visits,
          revenue: visits * doc.opdFee,
        };
      })
      .sort((a, b) => b.revenue - a.revenue);
  }, [doctors, appointments, fromDate, toDate]);

  const handleExport = (label: string) => {
    addToast({
      title: `${label} export queued`,
      description: 'Exported reports are available once backend storage is connected.',
      variant: 'info',
    });
  };

  return (
    <div>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Daily collection, department-wise OPD, and doctor-wise revenue"
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="h-9 px-3 text-xs bg-white border border-[#E2E8F0] rounded-[10px]"
            />
            <span className="text-xs text-[#64748B]">to</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="h-9 px-3 text-xs bg-white border border-[#E2E8F0] rounded-[10px]"
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleExport('CSV')}
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Collection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <IndianRupee className="h-4 w-4 text-[#0F766E]" />
              Collection Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[#64748B]">Invoices Generated</span>
              <span className="font-semibold">{collectionStats.count}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Total Billed</span>
              <span className="font-semibold">
                {formatINR(collectionStats.totalBilled)}
              </span>
            </div>
            <div className="flex justify-between text-[#059669]">
              <span>Collected</span>
              <span className="font-semibold">
                {formatINR(collectionStats.totalCollected)}
              </span>
            </div>
            <div className="flex justify-between text-[#D97706]">
              <span>Outstanding Due</span>
              <span className="font-semibold">
                {formatINR(collectionStats.totalDue)}
              </span>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] space-y-1.5 text-xs">
              <p className="font-semibold text-[#334155]">By Payment Mode</p>
              <div className="flex justify-between">
                <span className="text-[#64748B]">UPI</span>
                <span>{formatINR(collectionStats.byMode.UPI)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Cash</span>
                <span>{formatINR(collectionStats.byMode.Cash)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Card</span>
                <span>{formatINR(collectionStats.byMode.Card)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Insurance / TPA</span>
                <span>{formatINR(collectionStats.byMode.Insurance)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Department-wise OPD */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#0F766E]" />
              Department-wise OPD
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-[#E2E8F0]">
              {deptOpd.map(([dept, count]) => (
                <li
                  key={dept}
                  className="px-5 py-3 flex items-center justify-between text-sm"
                >
                  <span className="text-[#334155]">{dept}</span>
                  <span className="font-semibold text-[#0F172A] tabular-nums">
                    {count} visits
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Doctor-wise Revenue */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-[#0F766E]" />
              Doctor-wise OPD Revenue
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-[#E2E8F0] max-h-[380px] overflow-y-auto">
              {doctorRevenue.map((d) => (
                <li
                  key={d.name}
                  className="px-5 py-3 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[#0F172A] truncate">
                      {d.name}
                    </p>
                    <p className="text-[#64748B]">
                      {d.dept} • {d.visits} visits
                    </p>
                  </div>
                  <span className="font-semibold text-[#0F766E] tabular-nums shrink-0">
                    {formatINR(d.revenue)}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
