'use client';

import React, { useMemo, useState } from 'react';
import { Clock, MapPin, Phone, Stethoscope } from 'lucide-react';
import { useHmsStore } from '@/lib/store/hmsStore';
import { updateDoctorStatus } from '@/lib/services';
import { formatINR } from '@/lib/utils/format';
import { DoctorStatus } from '@/types';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function StaffPage() {
  const doctors = useHmsStore((s) => s.doctors);
  const departments = useHmsStore((s) => s.departments);
  const addToast = useHmsStore((s) => s.addToast);

  const [deptFilter, setDeptFilter] = useState('All');

  const filtered = useMemo(() => {
    if (deptFilter === 'All') return doctors;
    return doctors.filter((d) => d.departmentId === deptFilter);
  }, [doctors, deptFilter]);

  const handleStatusChange = async (id: string, status: DoctorStatus) => {
    const updated = await updateDoctorStatus(id, status);
    addToast({
      title: 'Doctor status updated',
      description: `${updated?.name} is now ${status}.`,
      variant: 'info',
    });
  };

  return (
    <div>
      <PageHeader
        title="Staff & Doctors Directory"
        subtitle={`${doctors.length} consultants across ${departments.length} clinical departments`}
        actions={
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="h-9 px-3 text-xs font-medium bg-white border border-[#E2E8F0] rounded-[10px]"
          >
            <option value="All">All Departments</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.name}
              </option>
            ))}
          </select>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((doc) => (
          <Card key={doc.id}>
            <CardContent className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-[10px] bg-[#F0FDFA] border border-[#CCFBF1] text-[#0F766E] flex items-center justify-center shrink-0">
                    <Stethoscope className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[#0F172A] truncate">
                      {doc.name}
                    </h3>
                    <p className="text-xs text-[#0F766E] font-medium">
                      {doc.qualification}
                    </p>
                    <p className="text-xs text-[#64748B] truncate">
                      {doc.departmentName} • {doc.specialization}
                    </p>
                  </div>
                </div>
                <StatusBadge label={doc.status} />
              </div>

              <div className="space-y-2 text-xs text-[#334155] pt-2 border-t border-[#E2E8F0]">
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-[#64748B] shrink-0" />
                  <span>{doc.opdTimings}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[#64748B] shrink-0" />
                  <span>
                    Room {doc.roomNumber} • {doc.availableDays.join(', ')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-[#64748B] shrink-0" />
                  <span>{doc.phone}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#0F172A]">
                  OPD Fee: {formatINR(doc.opdFee)}
                </span>
                <select
                  value={doc.status}
                  onChange={(e) =>
                    handleStatusChange(doc.id, e.target.value as DoctorStatus)
                  }
                  aria-label={`Change status for ${doc.name}`}
                  className="h-8 px-2.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg cursor-pointer"
                >
                  <option value="Available">Available</option>
                  <option value="In OPD">In OPD</option>
                  <option value="In OT">In OT</option>
                  <option value="On Leave">On Leave</option>
                </select>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
