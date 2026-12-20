'use client';

import React, { useMemo, useState } from 'react';
import { FlaskConical, Printer, TestTube2, FileCheck2 } from 'lucide-react';
import { useHmsStore } from '@/lib/store/hmsStore';
import { updateLabTestStatus } from '@/lib/services';
import { formatDate } from '@/lib/utils/format';
import { LabParameter, LabTest, LabTestStatus } from '@/types';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

export default function LaboratoryPage() {
  const labTests = useHmsStore((s) => s.labTests);
  const settings = useHmsStore((s) => s.settings);
  const addToast = useHmsStore((s) => s.addToast);

  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [resultTarget, setResultTarget] = useState<LabTest | null>(null);
  const [reportTarget, setReportTarget] = useState<LabTest | null>(null);

  // Result entry state
  const [paramName, setParamName] = useState('Primary Observation');
  const [paramValue, setParamValue] = useState('');
  const [paramUnit, setParamUnit] = useState('mg/dL');
  const [paramRange, setParamRange] = useState('Normal Reference');
  const [paramFlag, setParamFlag] = useState<'Normal' | 'High' | 'Low'>('Normal');
  const [remarks, setRemarks] = useState(
    'Verified by Dr. Pathologist. Correlate clinically.'
  );

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return labTests;
    return labTests.filter((t) => t.status === statusFilter);
  }, [labTests, statusFilter]);

  const handleQuickAdvance = async (
    test: LabTest,
    nextStatus: LabTestStatus
  ) => {
    await updateLabTestStatus(test.id, nextStatus);
    addToast({
      title: `${test.orderNumber} updated`,
      description: `${test.testName} is now ${nextStatus}.`,
      variant: 'success',
    });
  };

  const handleSaveResults = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resultTarget || !paramValue.trim()) return;
    const params: LabParameter[] = [
      {
        name: paramName,
        value: paramValue.trim(),
        unit: paramUnit,
        normalRange: paramRange,
        flag: paramFlag,
      },
    ];
    const updated = await updateLabTestStatus(
      resultTarget.id,
      'Report Ready',
      params,
      remarks
    );
    addToast({
      title: 'Lab report ready',
      description: `${resultTarget.testName} for ${resultTarget.patientName} published.`,
      variant: 'success',
    });
    setResultTarget(null);
    setParamValue('');
    if (updated) setReportTarget(updated);
  };

  const columns: Column<LabTest>[] = [
    {
      key: 'order',
      header: 'Order #',
      render: (t) => (
        <span className="font-mono text-xs font-semibold text-[#0F766E]">
          {t.orderNumber}
        </span>
      ),
    },
    {
      key: 'patient',
      header: 'Patient',
      render: (t) => (
        <div>
          <p className="font-medium text-[#0F172A]">{t.patientName}</p>
          <p className="text-xs text-[#64748B]">{t.patientUhid}</p>
        </div>
      ),
    },
    {
      key: 'test',
      header: 'Test & Category',
      render: (t) => (
        <div>
          <p className="font-medium text-[#334155]">{t.testName}</p>
          <p className="text-xs text-[#64748B]">
            {t.category} • {t.doctorName}
          </p>
        </div>
      ),
    },
    {
      key: 'orderedAt',
      header: 'Ordered',
      render: (t) => (
        <span className="text-xs text-[#64748B]">{formatDate(t.orderedAt)}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (t) => <StatusBadge label={t.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (t) => (
        <div className="flex items-center gap-1.5">
          {t.status === 'Ordered' && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => handleQuickAdvance(t, 'Sample Collected')}
            >
              <TestTube2 className="h-3.5 w-3.5 text-[#0F766E]" />
              Collect Sample
            </Button>
          )}
          {(t.status === 'Sample Collected' || t.status === 'In Progress') && (
            <Button
              size="sm"
              onClick={() => {
                setResultTarget(t);
                setParamName(t.testName);
              }}
            >
              <FileCheck2 className="h-3.5 w-3.5" />
              Enter Result
            </Button>
          )}
          {t.status === 'Report Ready' && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setReportTarget(t)}
            >
              <Printer className="h-3.5 w-3.5 text-[#0F766E]" />
              View / Print
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Laboratory & Diagnostics"
        subtitle="Manage sample collection, test results, and printable pathology reports"
        actions={
          <div className="flex items-center gap-2 text-xs text-[#64748B]">
            <FlaskConical className="h-4 w-4 text-[#0F766E]" />
            <span>
              {labTests.filter((t) => t.status !== 'Report Ready').length}{' '}
              pending orders
            </span>
          </div>
        }
      />

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(t) => t.id}
        searchPlaceholder="Search order #, patient, or test..."
        searchFilter={(t, q) =>
          t.orderNumber.toLowerCase().includes(q) ||
          t.patientName.toLowerCase().includes(q) ||
          t.testName.toLowerCase().includes(q)
        }
        toolbarExtra={
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 px-3 text-xs font-medium bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px]"
          >
            <option value="All">All Orders</option>
            <option value="Ordered">Ordered</option>
            <option value="Sample Collected">Sample Collected</option>
            <option value="In Progress">In Progress</option>
            <option value="Report Ready">Report Ready</option>
          </select>
        }
      />

      {/* Result Entry Modal */}
      <Modal
        open={Boolean(resultTarget)}
        onClose={() => setResultTarget(null)}
        title={`Enter Lab Result — ${resultTarget?.testName}`}
        subtitle={`${resultTarget?.patientName} (${resultTarget?.patientUhid}) • ${resultTarget?.orderNumber}`}
      >
        <form onSubmit={handleSaveResults} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-[#334155] mb-1">
                Parameter Name
              </label>
              <input
                type="text"
                required
                value={paramName}
                onChange={(e) => setParamName(e.target.value)}
                className="w-full h-9 px-3 text-sm border border-[#E2E8F0] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1">
                Observed Value *
              </label>
              <input
                type="text"
                required
                value={paramValue}
                onChange={(e) => setParamValue(e.target.value)}
                placeholder="e.g. 13.6 or Negative"
                className="w-full h-9 px-3 text-sm border border-[#E2E8F0] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1">
                Unit
              </label>
              <input
                type="text"
                value={paramUnit}
                onChange={(e) => setParamUnit(e.target.value)}
                className="w-full h-9 px-3 text-sm border border-[#E2E8F0] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1">
                Normal Range
              </label>
              <input
                type="text"
                value={paramRange}
                onChange={(e) => setParamRange(e.target.value)}
                className="w-full h-9 px-3 text-sm border border-[#E2E8F0] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1">
                Flag
              </label>
              <select
                value={paramFlag}
                onChange={(e) =>
                  setParamFlag(e.target.value as 'Normal' | 'High' | 'Low')
                }
                className="w-full h-9 px-3 text-sm border border-[#E2E8F0] rounded-lg bg-white"
              >
                <option value="Normal">Normal</option>
                <option value="High">High</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1">
              Pathologist Remarks
            </label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full h-9 px-3 text-sm border border-[#E2E8F0] rounded-lg"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setResultTarget(null)}
            >
              Cancel
            </Button>
            <Button type="submit">Publish Report Ready</Button>
          </div>
        </form>
      </Modal>

      {/* Printable Lab Report Modal */}
      <Modal
        open={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        title="Diagnostic Lab Report"
        size="lg"
      >
        {reportTarget && (
          <div className="print-sheet bg-white p-6 border border-[#E2E8F0] rounded-lg space-y-5 text-xs">
            <div className="border-b-2 border-[#0F766E] pb-4 flex justify-between items-start">
              <div>
                <h2 className="text-lg font-bold text-[#0F766E]">
                  {settings.name}
                </h2>
                <p className="text-[#64748B]">
                  Department of Pathology & Diagnostics
                </p>
                <p className="text-[#64748B]">
                  {settings.address}, {settings.city}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-sm text-[#0F172A]">LAB REPORT</p>
                <p className="font-mono text-[#0F766E] font-semibold">
                  {reportTarget.orderNumber}
                </p>
                <p className="text-[#64748B]">
                  Reported: {reportTarget.completedAt || formatDate(reportTarget.orderedAt)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 bg-[#F8FAFC] p-3 rounded-lg">
              <div>
                <span className="text-[#64748B]">Patient:</span>{' '}
                <strong>{reportTarget.patientName}</strong>
              </div>
              <div>
                <span className="text-[#64748B]">UHID:</span>{' '}
                <strong>{reportTarget.patientUhid}</strong>
              </div>
              <div>
                <span className="text-[#64748B]">Ref Doctor:</span>{' '}
                <strong>{reportTarget.doctorName}</strong>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#0F172A] mb-2">
                {reportTarget.testName} ({reportTarget.category})
              </h3>
              <table className="w-full text-left border border-[#E2E8F0]">
                <thead className="bg-[#F8FAFC]">
                  <tr>
                    <th className="p-2 border-b">Test Parameter</th>
                    <th className="p-2 border-b">Result</th>
                    <th className="p-2 border-b">Unit</th>
                    <th className="p-2 border-b">Reference Range</th>
                    <th className="p-2 border-b">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(reportTarget.parameters || []).map((p, i) => (
                    <tr key={i} className="border-b">
                      <td className="p-2 font-medium">{p.name}</td>
                      <td className="p-2 font-bold text-[#0F172A]">{p.value}</td>
                      <td className="p-2">{p.unit || '—'}</td>
                      <td className="p-2">{p.normalRange}</td>
                      <td className="p-2">
                        <StatusBadge label={p.flag || 'Normal'} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {reportTarget.remarks && (
              <p className="text-[#334155]">
                <strong>Remarks:</strong> {reportTarget.remarks}
              </p>
            )}

            <div className="pt-6 text-right">
              <p className="font-semibold">Dr. Ashwini Deshpande, MD (Pathology)</p>
              <p className="text-[#64748B]">Consultant Pathologist</p>
            </div>
          </div>
        )}

        <div className="mt-4 flex justify-end gap-2 no-print">
          <Button variant="secondary" onClick={() => setReportTarget(null)}>
            Close
          </Button>
          <Button onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print Report
          </Button>
        </div>
      </Modal>
    </div>
  );
}
