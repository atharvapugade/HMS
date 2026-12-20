'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserPlus } from 'lucide-react';
import { useHmsStore } from '@/lib/store/hmsStore';
import { getPatients } from '@/lib/services';
import { formatDate } from '@/lib/utils/format';
import { Patient, PaymentType } from '@/types';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';

export default function PatientsPage() {
  const router = useRouter();
  const patients = useHmsStore((s) => s.patients);
  const [loading, setLoading] = useState(true);
  const [paymentFilter, setPaymentFilter] = useState<string>('All');

  useEffect(() => {
    getPatients().finally(() => setLoading(false));
  }, []);

  const filteredData = useMemo(() => {
    if (paymentFilter === 'All') return patients;
    return patients.filter((p) => p.paymentType === paymentFilter);
  }, [patients, paymentFilter]);

  const columns: Column<Patient>[] = [
    {
      key: 'uhid',
      header: 'UHID',
      render: (p) => (
        <span className="font-mono text-xs font-semibold text-[#0F766E]">
          {p.uhid}
        </span>
      ),
    },
    {
      key: 'name',
      header: 'Patient',
      render: (p) => (
        <div>
          <p className="font-medium text-[#0F172A]">{p.name}</p>
          <p className="text-xs text-[#64748B]">
            {p.age} yrs • {p.gender} • {p.bloodGroup}
          </p>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (p) => <span className="text-xs text-[#334155]">{p.phone}</span>,
    },
    {
      key: 'abha',
      header: 'ABHA / Aadhaar',
      render: (p) => (
        <div className="text-xs">
          <p className="text-[#334155]">
            {p.abhaId ? `ABHA: ${p.abhaId}` : 'No ABHA'}
          </p>
          <p className="text-[#64748B]">{p.maskedAadhaar}</p>
        </div>
      ),
    },
    {
      key: 'payment',
      header: 'Payment Type',
      render: (p) => (
        <StatusBadge
          label={p.paymentType}
          tone={
            p.paymentType === 'Ayushman Bharat'
              ? 'emerald'
              : p.paymentType === 'Insurance' || p.paymentType === 'TPA'
              ? 'sky'
              : 'slate'
          }
        />
      ),
    },
    {
      key: 'registered',
      header: 'Registered',
      render: (p) => (
        <span className="text-xs text-[#64748B]">
          {formatDate(p.registeredAt)}
        </span>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Patients Directory"
        subtitle={`${patients.length} registered patients at Shree Sai Multispeciality Hospital`}
        actions={
          <Button onClick={() => router.push('/patients/new')}>
            <UserPlus className="h-4 w-4" />
            New Registration
          </Button>
        }
      />

      <DataTable
        data={filteredData}
        columns={columns}
        keyExtractor={(p) => p.id}
        loading={loading}
        searchPlaceholder="Search by name, UHID, or +91 phone..."
        searchFilter={(p, q) =>
          p.name.toLowerCase().includes(q) ||
          p.uhid.toLowerCase().includes(q) ||
          p.phone.toLowerCase().includes(q)
        }
        onRowClick={(p) => router.push(`/patients/${p.id}`)}
        toolbarExtra={
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            aria-label="Filter by payment type"
            className="h-9 px-3 text-xs font-medium bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[#0F172A] focus:outline-none focus:border-[#0F766E]"
          >
            <option value="All">All Payment Types</option>
            {(
              [
                'UPI',
                'Cash',
                'Card',
                'Insurance',
                'Ayushman Bharat',
                'TPA',
              ] as PaymentType[]
            ).map((pt) => (
              <option key={pt} value={pt}>
                {pt}
              </option>
            ))}
          </select>
        }
      />
    </div>
  );
}
