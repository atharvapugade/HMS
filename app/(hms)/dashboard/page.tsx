'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Users,
  UserPlus,
  BedDouble,
  Activity,
  IndianRupee,
  AlertCircle,
  CalendarClock,
  Pill,
  Stethoscope,
  ReceiptIndianRupee,
  FlaskConical,
  ArrowRight,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useHmsStore } from '@/lib/store/hmsStore';
import { TRANSLATIONS } from '@/lib/i18n/translations';
import {
  getAppointments,
  getBeds,
  getInvoices,
  getLabTests,
  getMedicines,
  getPatients,
} from '@/lib/services';
import { formatDate, formatINR, getRelativeDateISO } from '@/lib/utils/format';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  const role = useHmsStore((s) => s.role);
  const language = useHmsStore((s) => s.language);
  const patients = useHmsStore((s) => s.patients);
  const appointments = useHmsStore((s) => s.appointments);
  const beds = useHmsStore((s) => s.beds);
  const invoices = useHmsStore((s) => s.invoices);
  const medicines = useHmsStore((s) => s.medicines);
  const labTests = useHmsStore((s) => s.labTests);

  const t = TRANSLATIONS[language].dashboard;
  const today = getRelativeDateISO(0);

  useEffect(() => {
    let active = true;
    Promise.all([
      getPatients(),
      getAppointments(),
      getBeds(),
      getInvoices(),
      getMedicines(),
      getLabTests(),
    ]).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const metrics = useMemo(() => {
    const todaysAppointments = appointments.filter(
      (a) => a.date === today && a.status !== 'Cancelled'
    );
    const newRegistrations = patients.filter(
      (p) => p.registeredAt === today
    ).length;
    const occupiedBeds = beds.filter((b) => b.status === 'Occupied');
    const occupancyPct =
      beds.length > 0
        ? Math.round((occupiedBeds.length / beds.length) * 100)
        : 0;
    const todaysInvoices = invoices.filter((inv) => inv.date === today);
    const todaysRevenue = todaysInvoices.reduce(
      (sum, inv) => sum + inv.paidAmount,
      0
    );
    const pendingBills = invoices.filter(
      (inv) => inv.status === 'Due' || inv.status === 'Partial'
    );
    const pendingAmount = pendingBills.reduce(
      (sum, inv) => sum + inv.dueAmount,
      0
    );
    const lowStockMeds = medicines.filter((m) => m.stock <= m.reorderLevel);
    const liveQueue = appointments
      .filter(
        (a) =>
          a.date === today &&
          (a.status === 'Checked-in' || a.status === 'In consultation')
      )
      .sort((a, b) => a.tokenNumber - b.tokenNumber);

    return {
      todaysAppointments,
      newRegistrations,
      occupiedBedsCount: occupiedBeds.length,
      totalBeds: beds.length,
      occupancyPct,
      todaysRevenue,
      pendingBillsCount: pendingBills.length,
      pendingAmount,
      lowStockMeds,
      liveQueue,
    };
  }, [appointments, patients, beds, invoices, medicines, today]);

  // 7-day OPD trend from real appointments
  const opdTrendData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const offset = i - 6;
      const iso = getRelativeDateISO(offset);
      const count = appointments.filter(
        (a) => a.date === iso && a.status !== 'Cancelled'
      ).length;
      return {
        day: formatDate(iso).slice(0, 6),
        visits: count,
      };
    });
  }, [appointments]);

  // Revenue by department (derived from appointments + invoices)
  const deptRevenueData = useMemo(() => {
    const map = new Map<string, number>();
    appointments
      .filter((a) => a.status !== 'Cancelled')
      .forEach((a) => {
        const current = map.get(a.departmentName) || 0;
        const estFee = a.departmentName === 'Cardiology' ? 1000 : a.departmentName === 'Orthopaedics' || a.departmentName === 'Gynaecology' ? 700 : 550;
        map.set(a.departmentName, current + estFee);
      });
    return Array.from(map.entries())
      .map(([name, revenue]) => ({
        dept: name.length > 10 ? `${name.slice(0, 9)}.` : name,
        revenue,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);
  }, [appointments]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-72" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.title}
        subtitle={`${t.subtitle} • ${formatDate(today)}`}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            {(role === 'admin' || role === 'receptionist') && (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => router.push('/appointments')}
                >
                  <CalendarClock className="h-4 w-4 text-[#0F766E]" />
                  {t.bookAppointment}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => router.push('/billing')}
                >
                  <ReceiptIndianRupee className="h-4 w-4 text-[#0F766E]" />
                  {t.createBill}
                </Button>
                <Button
                  size="sm"
                  onClick={() => router.push('/patients/new')}
                >
                  <UserPlus className="h-4 w-4" />
                  {t.registerNewPatient}
                </Button>
              </>
            )}
            {role === 'doctor' && (
              <Button size="sm" onClick={() => router.push('/consultation')}>
                <Stethoscope className="h-4 w-4" />
                Open Consultation Desk
              </Button>
            )}
            {role === 'pharmacist' && (
              <Button size="sm" onClick={() => router.push('/pharmacy')}>
                <Pill className="h-4 w-4" />
                Open Pharmacy Counter
              </Button>
            )}
            {role === 'lab_tech' && (
              <Button size="sm" onClick={() => router.push('/laboratory')}>
                <FlaskConical className="h-4 w-4" />
                Open Lab Queue
              </Button>
            )}
          </div>
        }
      />

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title={t.todaysOpd}
          value={metrics.todaysAppointments.length}
          subtitle={`${metrics.liveQueue.length} currently waiting`}
          icon={Users}
          tone="teal"
          onClick={() => router.push('/appointments')}
        />
        <StatCard
          title={t.newRegistrations}
          value={metrics.newRegistrations}
          subtitle={`${patients.length} total UHIDs`}
          icon={UserPlus}
          tone="teal"
          onClick={() => router.push('/patients')}
        />
        <StatCard
          title={t.admittedPatients}
          value={metrics.occupiedBedsCount}
          subtitle={`Across 4 hospital wards`}
          icon={BedDouble}
          tone="slate"
          onClick={() => router.push('/ipd')}
        />
        <StatCard
          title={t.bedOccupancy}
          value={`${metrics.occupancyPct}%`}
          subtitle={`${metrics.totalBeds - metrics.occupiedBedsCount} beds non-occupied`}
          icon={Activity}
          tone="emerald"
          onClick={() => router.push('/ipd')}
        />
        <StatCard
          title={t.todaysRevenue}
          value={formatINR(metrics.todaysRevenue)}
          subtitle="Collected today"
          icon={IndianRupee}
          tone="emerald"
          onClick={() => router.push('/billing')}
        />
        <StatCard
          title={t.pendingBills}
          value={metrics.pendingBillsCount}
          subtitle={`${formatINR(metrics.pendingAmount)} due`}
          icon={AlertCircle}
          tone="amber"
          onClick={() => router.push('/billing')}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{t.opdTrend}</CardTitle>
            <span className="text-xs text-[#64748B]">Daily patient footfall</span>
          </CardHeader>
          <CardContent className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={opdTrendData}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="tealFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0F766E" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#0F766E" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={{ stroke: '#E2E8F0' }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="visits"
                  stroke="#0F766E"
                  strokeWidth={2}
                  fill="url(#tealFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t.revenueByDept}</CardTitle>
            <span className="text-xs text-[#64748B]">7-day OPD estimates (₹)</span>
          </CardHeader>
          <CardContent className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={deptRevenueData}
                margin={{ top: 8, right: 12, left: -8, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="dept"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={{ stroke: '#E2E8F0' }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={{ stroke: '#E2E8F0' }}
                />
                <Tooltip
                  formatter={(val) => formatINR(Number(val))}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="revenue"
                  fill="#0F766E"
                  radius={[6, 6, 0, 0]}
                  barSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Operational Lists Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live OPD Queue */}
        <Card>
          <CardHeader>
            <CardTitle>{t.liveQueue}</CardTitle>
            <Link
              href="/queue"
              className="text-xs font-medium text-[#0F766E] hover:underline flex items-center gap-1"
            >
              Open queue <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {metrics.liveQueue.length === 0 ? (
              <p className="p-5 text-xs text-[#64748B]">
                No patients currently waiting in queue.
              </p>
            ) : (
              <ul className="divide-y divide-[#E2E8F0]">
                {metrics.liveQueue.slice(0, 6).map((item) => (
                  <li
                    key={item.id}
                    className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#F8FAFC]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="h-8 w-8 rounded-lg bg-[#F0FDFA] border border-[#CCFBF1] text-[#0F766E] text-xs font-bold flex items-center justify-center shrink-0">
                        #{item.tokenNumber}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#0F172A] truncate">
                          {item.patientName}
                        </p>
                        <p className="text-xs text-[#64748B] truncate">
                          {item.doctorName}
                        </p>
                      </div>
                    </div>
                    <StatusBadge label={item.status} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Today's Appointments */}
        <Card>
          <CardHeader>
            <CardTitle>{t.todaysAppointments}</CardTitle>
            <Link
              href="/appointments"
              className="text-xs font-medium text-[#0F766E] hover:underline flex items-center gap-1"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-[#E2E8F0]">
              {metrics.todaysAppointments.slice(0, 6).map((apt) => (
                <li
                  key={apt.id}
                  className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#F8FAFC]"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#0F172A] truncate">
                      {apt.patientName}
                    </p>
                    <p className="text-xs text-[#64748B] flex items-center gap-1.5 truncate">
                      <Clock className="h-3 w-3 shrink-0" />
                      {apt.slot} • {apt.departmentName}
                    </p>
                  </div>
                  <StatusBadge label={apt.status} />
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Low Stock Alerts & Lab Pending */}
        <Card>
          <CardHeader>
            <CardTitle>{t.lowStockAlerts}</CardTitle>
            <Link
              href="/pharmacy"
              className="text-xs font-medium text-[#0F766E] hover:underline flex items-center gap-1"
            >
              Pharmacy <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-[#E2E8F0]">
              {metrics.lowStockMeds.slice(0, 5).map((med) => (
                <li
                  key={med.id}
                  className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#F8FAFC]"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#0F172A] truncate">
                      {med.name}
                    </p>
                    <p className="text-xs text-[#64748B] truncate">
                      Batch {med.batchNumber} • Reorder at {med.reorderLevel}
                    </p>
                  </div>
                  <StatusBadge
                    label={`${med.stock} left`}
                    tone={med.stock <= 8 ? 'red' : 'amber'}
                  />
                </li>
              ))}
            </ul>
            {labTests.filter((l) => l.status !== 'Report Ready').length > 0 && (
              <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between text-xs">
                <span className="text-[#475569] font-medium">
                  {labTests.filter((l) => l.status !== 'Report Ready').length}{' '}
                  lab tests pending results
                </span>
                <Link
                  href="/laboratory"
                  className="text-[#0F766E] font-medium hover:underline"
                >
                  Open Lab
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
