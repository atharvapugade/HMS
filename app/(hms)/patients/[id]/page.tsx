'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  CalendarPlus,
  Phone,
  MapPin,
  Shield,
  Stethoscope,
  FlaskConical,
  ReceiptIndianRupee,
  BedDouble,
  FileText,
} from 'lucide-react';
import { useHmsStore } from '@/lib/store/hmsStore';
import { getPatientById } from '@/lib/services';
import { formatDate, formatINR } from '@/lib/utils/format';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { cn } from '@/lib/utils/cn';

type TabKey =
  | 'overview'
  | 'visits'
  | 'prescriptions'
  | 'labs'
  | 'bills'
  | 'admissions';

export default function PatientProfilePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [loading, setLoading] = useState(true);

  const patients = useHmsStore((s) => s.patients);
  const appointments = useHmsStore((s) => s.appointments);
  const consultations = useHmsStore((s) => s.consultations);
  const labTests = useHmsStore((s) => s.labTests);
  const invoices = useHmsStore((s) => s.invoices);
  const beds = useHmsStore((s) => s.beds);

  const patient = useMemo(
    () => patients.find((p) => p.id === params.id),
    [patients, params.id]
  );

  useEffect(() => {
    if (params.id) {
      getPatientById(params.id).finally(() => setLoading(false));
    }
  }, [params.id]);

  const patientAppointments = useMemo(
    () => appointments.filter((a) => a.patientId === params.id),
    [appointments, params.id]
  );
  const patientConsultations = useMemo(
    () => consultations.filter((c) => c.patientId === params.id),
    [consultations, params.id]
  );
  const patientLabs = useMemo(
    () => labTests.filter((l) => l.patientId === params.id),
    [labTests, params.id]
  );
  const patientInvoices = useMemo(
    () => invoices.filter((i) => i.patientId === params.id),
    [invoices, params.id]
  );
  const patientBeds = useMemo(
    () => beds.filter((b) => b.patientId === params.id),
    [beds, params.id]
  );

  if (!loading && !patient) {
    return (
      <EmptyState
        icon={FileText}
        title="Patient not found"
        description="The requested UHID could not be located in this session."
        action={
          <Button onClick={() => router.push('/patients')}>
            Back to Patients
          </Button>
        }
      />
    );
  }

  if (!patient) {
    return (
      <div className="p-8 text-sm text-[#64748B]">Loading patient profile...</div>
    );
  }

  const tabs: { key: TabKey; label: string; count?: number }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'visits', label: 'Visits', count: patientAppointments.length },
    {
      key: 'prescriptions',
      label: 'Prescriptions',
      count: patientConsultations.length,
    },
    { key: 'labs', label: 'Lab Reports', count: patientLabs.length },
    { key: 'bills', label: 'Bills', count: patientInvoices.length },
    { key: 'admissions', label: 'Admissions', count: patientBeds.length },
  ];

  return (
    <div>
      <PageHeader
        title={patient.name}
        subtitle={`${patient.uhid} • ${patient.age} yrs, ${patient.gender} • Blood Group ${patient.bloodGroup}`}
        backHref="/patients"
        backLabel="All Patients"
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              onClick={() => router.push(`/appointments?bookFor=${patient.id}`)}
            >
              <CalendarPlus className="h-4 w-4 text-[#0F766E]" />
              Book Appointment
            </Button>
            <Button onClick={() => router.push(`/billing?patient=${patient.id}`)}>
              <ReceiptIndianRupee className="h-4 w-4" />
              Create Bill
            </Button>
          </div>
        }
      />

      {/* Tabs */}
      <div className="border-b border-[#E2E8F0] mb-6 flex items-center gap-1 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition-colors cursor-pointer flex items-center gap-2',
              activeTab === tab.key
                ? 'border-[#0F766E] text-[#0F766E]'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            )}
          >
            {tab.label}
            {typeof tab.count === 'number' && (
              <span className="px-1.5 py-0.5 text-[11px] rounded-full bg-[#F1F5F9] text-[#475569]">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Demographics & Contact</CardTitle>
              <StatusBadge label={patient.paymentType} tone="teal" />
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
              <div className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-[#64748B] mt-0.5" />
                <div>
                  <p className="text-xs text-[#64748B]">Mobile Number</p>
                  <p className="font-medium text-[#0F172A]">{patient.phone}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#64748B] mt-0.5" />
                <div>
                  <p className="text-xs text-[#64748B]">Address</p>
                  <p className="font-medium text-[#0F172A]">
                    {patient.address}, {patient.city}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Shield className="h-4 w-4 text-[#64748B] mt-0.5" />
                <div>
                  <p className="text-xs text-[#64748B]">ABHA & Aadhaar</p>
                  <p className="font-medium text-[#0F172A]">
                    {patient.abhaId || 'ABHA not linked'}
                  </p>
                  <p className="text-xs text-[#64748B]">
                    Aadhaar: {patient.maskedAadhaar}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Emergency Contact</p>
                <p className="font-medium text-[#0F172A]">
                  {patient.emergencyContactName}
                </p>
                <p className="text-xs text-[#64748B]">
                  {patient.emergencyContactPhone}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Registered On</p>
                <p className="font-medium text-[#0F172A]">
                  {formatDate(patient.registeredAt)}
                </p>
              </div>
              {patient.insuranceProvider && (
                <div>
                  <p className="text-xs text-[#64748B]">Insurance / TPA</p>
                  <p className="font-medium text-[#0F172A]">
                    {patient.insuranceProvider}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Total OPD Visits</span>
                <span className="font-semibold text-[#0F172A]">
                  {patientAppointments.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Prescriptions</span>
                <span className="font-semibold text-[#0F172A]">
                  {patientConsultations.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Lab Orders</span>
                <span className="font-semibold text-[#0F172A]">
                  {patientLabs.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Total Billed</span>
                <span className="font-semibold text-[#0F172A]">
                  {formatINR(
                    patientInvoices.reduce((s, i) => s + i.grandTotal, 0)
                  )}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'visits' && (
        <Card>
          <CardContent className="p-0">
            {patientAppointments.length === 0 ? (
              <EmptyState
                icon={CalendarPlus}
                title="No OPD visits recorded"
                description="Book an appointment to start this patient's visit history."
              />
            ) : (
              <ul className="divide-y divide-[#E2E8F0]">
                {patientAppointments.map((apt) => (
                  <li
                    key={apt.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#0F172A]">
                        {apt.doctorName} • {apt.departmentName}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {formatDate(apt.date)} at {apt.slot} • Token #
                        {apt.tokenNumber} ({apt.type})
                      </p>
                      {apt.chiefComplaint && (
                        <p className="mt-1 text-xs text-[#334155]">
                          Complaint: {apt.chiefComplaint}
                        </p>
                      )}
                    </div>
                    <StatusBadge label={apt.status} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'prescriptions' && (
        <Card>
          <CardContent className="p-0">
            {patientConsultations.length === 0 ? (
              <EmptyState
                icon={Stethoscope}
                title="No prescriptions yet"
                description="Prescriptions generated from Doctor Consultation will appear here."
              />
            ) : (
              <div className="divide-y divide-[#E2E8F0]">
                {patientConsultations.map((con) => (
                  <div key={con.id} className="p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-[#0F172A]">
                        {con.diagnosis}
                      </p>
                      <span className="text-xs text-[#64748B]">
                        {formatDate(con.date)} • {con.doctorName}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B]">
                      Symptoms: {con.symptoms}
                    </p>
                    <div className="mt-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 space-y-1.5">
                      {con.prescriptions.map((rx, idx) => (
                        <div
                          key={idx}
                          className="text-xs flex flex-wrap justify-between gap-2"
                        >
                          <span className="font-medium text-[#0F172A]">
                            {rx.medicineName} ({rx.dosage})
                          </span>
                          <span className="text-[#475569]">
                            {rx.frequency} • {rx.durationDays} days •{' '}
                            {rx.instructions}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'labs' && (
        <Card>
          <CardContent className="p-0">
            {patientLabs.length === 0 ? (
              <EmptyState
                icon={FlaskConical}
                title="No lab orders"
                description="Lab investigations ordered for this patient will appear here."
              />
            ) : (
              <ul className="divide-y divide-[#E2E8F0]">
                {patientLabs.map((lab) => (
                  <li
                    key={lab.id}
                    className="p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#0F172A]">
                        {lab.testName}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {lab.orderNumber} • Ordered {formatDate(lab.orderedAt)}{' '}
                        by {lab.doctorName}
                      </p>
                    </div>
                    <StatusBadge label={lab.status} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'bills' && (
        <Card>
          <CardContent className="p-0">
            {patientInvoices.length === 0 ? (
              <EmptyState
                icon={ReceiptIndianRupee}
                title="No invoices found"
                description="Invoices generated for this patient will appear here."
              />
            ) : (
              <ul className="divide-y divide-[#E2E8F0]">
                {patientInvoices.map((inv) => (
                  <li
                    key={inv.id}
                    className="p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#0F172A]">
                        {inv.invoiceNumber} — {formatINR(inv.grandTotal)}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {formatDate(inv.date)} • Paid {formatINR(inv.paidAmount)}{' '}
                        • Mode: {inv.paymentMode}
                      </p>
                    </div>
                    <StatusBadge label={inv.status} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'admissions' && (
        <Card>
          <CardContent className="p-0">
            {patientBeds.length === 0 ? (
              <EmptyState
                icon={BedDouble}
                title="Not currently admitted"
                description="Active IPD ward admissions for this patient will appear here."
              />
            ) : (
              <ul className="divide-y divide-[#E2E8F0]">
                {patientBeds.map((b) => (
                  <li key={b.id} className="p-4 flex justify-between items-center">
                    <div>
                      <p className="text-sm font-medium text-[#0F172A]">
                        Bed {b.bedNumber} ({b.ward} Ward)
                      </p>
                      <p className="text-xs text-[#64748B]">
                        Admitted {formatDate(b.admittedAt)} • Under{' '}
                        {b.doctorName}
                      </p>
                      <p className="text-xs text-[#334155] mt-1">
                        Diagnosis: {b.diagnosis}
                      </p>
                    </div>
                    <StatusBadge label={b.status} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
