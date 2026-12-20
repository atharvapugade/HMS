'use client';

import React, { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Plus,
  Trash2,
  Printer,
  CheckCircle2,
  History,
  FlaskConical,
  Pill,
} from 'lucide-react';
import { useHmsStore } from '@/lib/store/hmsStore';
import { saveConsultation } from '@/lib/services';
import { formatDate, getRelativeDateISO } from '@/lib/utils/format';
import { PrescriptionItem } from '@/types';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

const COMMON_LABS = [
  'Complete Blood Count (CBC)',
  'Liver Function Test (LFT)',
  'Kidney Function Test (KFT)',
  'HbA1c (Glycated Haemoglobin)',
  'Lipid Profile',
  'Thyroid Profile (T3, T4, TSH)',
  'Dengue NS1 Antigen',
  'Urine Routine & Microscopy',
  'Chest X-Ray (PA View)',
];

function ConsultationContent() {
  const searchParams = useSearchParams();
  const aptParam = searchParams.get('apt');

  const appointments = useHmsStore((s) => s.appointments);
  const patients = useHmsStore((s) => s.patients);
  const doctors = useHmsStore((s) => s.doctors);
  const medicines = useHmsStore((s) => s.medicines);
  const consultations = useHmsStore((s) => s.consultations);
  const settings = useHmsStore((s) => s.settings);
  const addToast = useHmsStore((s) => s.addToast);

  const initialApt = useMemo(
    () =>
      appointments.find((a) => a.id === aptParam) ||
      appointments.find((a) => a.status === 'In consultation') ||
      appointments[0],
    [appointments, aptParam]
  );

  const [selectedPatientId, setSelectedPatientId] = useState(
    initialApt?.patientId || patients[0]?.id || ''
  );
  const [selectedDoctorId, setSelectedDoctorId] = useState(
    initialApt?.doctorId || doctors[0]?.id || ''
  );

  // Vitals
  const [bp, setBp] = useState(initialApt?.vitals?.bp || '120/80');
  const [pulse, setPulse] = useState(String(initialApt?.vitals?.pulse || 76));
  const [temp, setTemp] = useState(String(initialApt?.vitals?.temp || 98.6));
  const [spo2, setSpo2] = useState(String(initialApt?.vitals?.spo2 || 98));
  const [weight, setWeight] = useState(String(initialApt?.vitals?.weight || 68));

  // Clinical Notes
  const [symptoms, setSymptoms] = useState(initialApt?.chiefComplaint || '');
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState(getRelativeDateISO(7));

  // Prescription Builder
  const [rxList, setRxList] = useState<PrescriptionItem[]>([]);
  const [medQuery, setMedQuery] = useState('');
  const [medDosage, setMedDosage] = useState('1 tab');
  const [medFreq, setMedFreq] = useState('1-0-1');
  const [medDays, setMedDays] = useState('5');
  const [medInst, setMedInst] = useState('After food');

  // Lab Orders
  const [selectedLabs, setSelectedLabs] = useState<string[]>([]);

  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const patient = patients.find((p) => p.id === selectedPatientId);
  const doctor = doctors.find((d) => d.id === selectedDoctorId);
  const pastConsults = consultations.filter(
    (c) => c.patientId === selectedPatientId
  );

  const medSuggestions = useMemo(() => {
    if (!medQuery.trim()) return [];
    const q = medQuery.toLowerCase();
    return medicines
      .filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.genericName.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [medicines, medQuery]);

  const handleAddRx = (customName?: string, customId?: string) => {
    const finalName = customName || medQuery.trim();
    if (!finalName) return;
    setRxList((prev) => [
      ...prev,
      {
        medicineId: customId,
        medicineName: finalName,
        dosage: medDosage,
        frequency: medFreq,
        durationDays: Number(medDays) || 5,
        instructions: medInst,
      },
    ]);
    setMedQuery('');
  };

  const toggleLab = (labName: string) => {
    setSelectedLabs((prev) =>
      prev.includes(labName)
        ? prev.filter((l) => l !== labName)
        : [...prev, labName]
    );
  };

  const handleSave = async () => {
    if (!selectedPatientId || !selectedDoctorId || !diagnosis.trim()) {
      addToast({
        title: 'Diagnosis required',
        description: 'Please enter a clinical diagnosis before saving.',
        variant: 'warning',
      });
      return;
    }

    setSaving(true);
    try {
      await saveConsultation({
        appointmentId:
          initialApt?.patientId === selectedPatientId
            ? initialApt.id
            : undefined,
        patientId: selectedPatientId,
        doctorId: selectedDoctorId,
        vitals: {
          bp,
          pulse: Number(pulse) || 76,
          temp: Number(temp) || 98.6,
          spo2: Number(spo2) || 98,
          weight: Number(weight) || 65,
          recordedAt: new Date().toISOString(),
        },
        symptoms: symptoms.trim() || 'Routine evaluation',
        diagnosis: diagnosis.trim(),
        notes: notes.trim() || undefined,
        prescriptions: rxList,
        labOrders: selectedLabs,
        followUpDate: followUpDate || undefined,
      });

      addToast({
        title: 'Consultation saved',
        description:
          selectedLabs.length > 0
            ? `Prescription saved & ${selectedLabs.length} lab order(s) sent to Laboratory.`
            : 'Prescription saved to patient record.',
        variant: 'success',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Doctor Consultation & Rx"
        subtitle="Record vitals, clinical diagnosis, e-prescription, and lab orders"
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => setPreviewOpen(true)}>
              <Printer className="h-4 w-4 text-[#0F766E]" />
              Print Prescription
            </Button>
            <Button onClick={handleSave} loading={saving}>
              <CheckCircle2 className="h-4 w-4" />
              Save Consultation
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Patient & History */}
        <div className="lg:col-span-4 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Patient & Consulting Doctor</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1.5">
                  Patient
                </label>
                <select
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-[10px] bg-white focus:outline-none focus:border-[#0F766E]"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.uhid})
                    </option>
                  ))}
                </select>
              </div>

              {patient && (
                <div className="p-3 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0] text-xs space-y-1">
                  <p className="font-semibold text-[#0F172A]">
                    {patient.age} yrs • {patient.gender} • {patient.bloodGroup}
                  </p>
                  <p className="text-[#64748B]">Phone: {patient.phone}</p>
                  <p className="text-[#64748B]">
                    Payment: {patient.paymentType}
                  </p>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1.5">
                  Consulting Doctor
                </label>
                <select
                  value={selectedDoctorId}
                  onChange={(e) => setSelectedDoctorId(e.target.value)}
                  className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-[10px] bg-white focus:outline-none focus:border-[#0F766E]"
                >
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.departmentName})
                    </option>
                  ))}
                </select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-4 w-4 text-[#0F766E]" />
                Past Consultations ({pastConsults.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {pastConsults.length === 0 ? (
                <p className="p-5 text-xs text-[#64748B]">
                  No previous consultations recorded for this patient.
                </p>
              ) : (
                <ul className="divide-y divide-[#E2E8F0]">
                  {pastConsults.map((c) => (
                    <li key={c.id} className="p-4 text-xs space-y-1">
                      <div className="flex justify-between font-semibold text-[#0F172A]">
                        <span>{c.diagnosis}</span>
                        <span className="text-[#64748B]">
                          {formatDate(c.date)}
                        </span>
                      </div>
                      <p className="text-[#64748B]">{c.doctorName}</p>
                      <p className="text-[#334155]">
                        {c.prescriptions.length} medicine(s) prescribed
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Vitals, Clinical Notes, Rx, Labs */}
        <div className="lg:col-span-8 space-y-5">
          {/* Vitals */}
          <Card>
            <CardHeader>
              <CardTitle>Vitals</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                  BP (mmHg)
                </label>
                <input
                  type="text"
                  value={bp}
                  onChange={(e) => setBp(e.target.value)}
                  className="w-full h-9 px-3 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0F766E]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                  Pulse (bpm)
                </label>
                <input
                  type="number"
                  value={pulse}
                  onChange={(e) => setPulse(e.target.value)}
                  className="w-full h-9 px-3 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0F766E]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                  Temp (°F)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={temp}
                  onChange={(e) => setTemp(e.target.value)}
                  className="w-full h-9 px-3 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0F766E]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                  SpO2 (%)
                </label>
                <input
                  type="number"
                  value={spo2}
                  onChange={(e) => setSpo2(e.target.value)}
                  className="w-full h-9 px-3 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0F766E]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full h-9 px-3 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </CardContent>
          </Card>

          {/* Symptoms & Diagnosis */}
          <Card>
            <CardHeader>
              <CardTitle>Clinical Findings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1.5">
                  Presenting Symptoms
                </label>
                <textarea
                  rows={2}
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="Fever for 3 days, dry cough, mild headache..."
                  className="w-full p-3 text-sm border border-[#E2E8F0] rounded-[10px] focus:outline-none focus:border-[#0F766E]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1.5">
                    Diagnosis *
                  </label>
                  <input
                    type="text"
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    placeholder="e.g. Acute Viral Upper Respiratory Infection"
                    className="w-full h-10 px-3.5 text-sm border border-[#E2E8F0] rounded-[10px] focus:outline-none focus:border-[#0F766E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1.5">
                    Follow-up Date
                  </label>
                  <input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="w-full h-10 px-3.5 text-sm border border-[#E2E8F0] rounded-[10px] focus:outline-none focus:border-[#0F766E]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1.5">
                  Clinical Advice / Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Plenty of oral fluids, rest, report if fever > 102°F"
                  className="w-full h-10 px-3.5 text-sm border border-[#E2E8F0] rounded-[10px] focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </CardContent>
          </Card>

          {/* Prescription Builder */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Pill className="h-4 w-4 text-[#0F766E]" />
                Prescription Builder (Rx)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                <div className="sm:col-span-4 relative">
                  <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                    Medicine (Autocomplete)
                  </label>
                  <input
                    type="text"
                    value={medQuery}
                    onChange={(e) => setMedQuery(e.target.value)}
                    placeholder="Type Dolo, Pan-D, Augmentin..."
                    className="w-full h-9 px-3 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0F766E]"
                  />
                  {medSuggestions.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-1 z-20 bg-white border border-[#E2E8F0] rounded-lg shadow-lg max-h-48 overflow-y-auto">
                      {medSuggestions.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => handleAddRx(m.name, m.id)}
                          className="w-full text-left px-3 py-2 text-xs hover:bg-[#F0FDFA] border-b border-[#E2E8F0] last:border-0 cursor-pointer"
                        >
                          <p className="font-medium text-[#0F172A]">{m.name}</p>
                          <p className="text-[11px] text-[#64748B]">
                            {m.genericName} • Stock: {m.stock}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                    Dose
                  </label>
                  <input
                    type="text"
                    value={medDosage}
                    onChange={(e) => setMedDosage(e.target.value)}
                    className="w-full h-9 px-2.5 text-xs border border-[#E2E8F0] rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                    Frequency
                  </label>
                  <select
                    value={medFreq}
                    onChange={(e) => setMedFreq(e.target.value)}
                    className="w-full h-9 px-2 text-xs border border-[#E2E8F0] rounded-lg bg-white"
                  >
                    <option value="1-0-1">1-0-1</option>
                    <option value="1-1-1">1-1-1</option>
                    <option value="1-0-0">1-0-0</option>
                    <option value="0-0-1">0-0-1</option>
                    <option value="SOS">SOS</option>
                  </select>
                </div>

                <div className="sm:col-span-1">
                  <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                    Days
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={medDays}
                    onChange={(e) => setMedDays(e.target.value)}
                    className="w-full h-9 px-2 text-xs border border-[#E2E8F0] rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                    Instructions
                  </label>
                  <select
                    value={medInst}
                    onChange={(e) => setMedInst(e.target.value)}
                    className="w-full h-9 px-2 text-xs border border-[#E2E8F0] rounded-lg bg-white"
                  >
                    <option value="After food">After food</option>
                    <option value="Before food">Before food</option>
                    <option value="Empty stomach">Empty stomach</option>
                    <option value="At bedtime">At bedtime</option>
                  </select>
                </div>

                <div className="sm:col-span-1">
                  <Button
                    size="sm"
                    className="w-full h-9"
                    onClick={() => handleAddRx()}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {rxList.length > 0 && (
                <div className="border border-[#E2E8F0] rounded-[10px] overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B]">
                      <tr>
                        <th className="px-3 py-2 font-semibold">Medicine</th>
                        <th className="px-3 py-2 font-semibold">Dose</th>
                        <th className="px-3 py-2 font-semibold">Freq</th>
                        <th className="px-3 py-2 font-semibold">Days</th>
                        <th className="px-3 py-2 font-semibold">Notes</th>
                        <th className="px-3 py-2" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {rxList.map((rx, idx) => (
                        <tr key={idx}>
                          <td className="px-3 py-2.5 font-medium text-[#0F172A]">
                            {rx.medicineName}
                          </td>
                          <td className="px-3 py-2.5">{rx.dosage}</td>
                          <td className="px-3 py-2.5 font-mono">
                            {rx.frequency}
                          </td>
                          <td className="px-3 py-2.5">{rx.durationDays}d</td>
                          <td className="px-3 py-2.5 text-[#64748B]">
                            {rx.instructions}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                setRxList((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              className="text-[#94A3B8] hover:text-[#DC2626] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Lab Test Orders */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FlaskConical className="h-4 w-4 text-[#0F766E]" />
                Order Lab Investigations
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {COMMON_LABS.map((lab) => {
                const active = selectedLabs.includes(lab);
                return (
                  <button
                    key={lab}
                    type="button"
                    onClick={() => toggleLab(lab)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F0FDFA] text-[#0F766E] border-[#0F766E]'
                        : 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] hover:border-[#CBD5E1]'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {lab}
                  </button>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Printable Prescription Preview Modal */}
      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Prescription Print Preview"
        size="lg"
      >
        <div className="print-sheet bg-white p-6 border border-[#E2E8F0] rounded-lg space-y-5 text-sm">
          {/* Hospital Letterhead */}
          <div className="border-b-2 border-[#0F766E] pb-4 flex justify-between items-start gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#0F766E]">
                {settings.name}
              </h2>
              <p className="text-xs text-[#64748B]">
                {settings.address}, {settings.city} - {settings.pincode}
              </p>
              <p className="text-xs text-[#64748B]">
                Phone: {settings.phone} • Reg No: {settings.registrationNumber}
              </p>
            </div>
            <div className="text-right text-xs">
              <p className="font-semibold text-[#0F172A]">{doctor?.name}</p>
              <p className="text-[#64748B]">{doctor?.qualification}</p>
              <p className="text-[#64748B]">{doctor?.departmentName}</p>
            </div>
          </div>

          {/* Patient Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#F8FAFC] p-3 rounded-lg text-xs">
            <div>
              <span className="text-[#64748B]">Patient:</span>{' '}
              <strong>{patient?.name}</strong>
            </div>
            <div>
              <span className="text-[#64748B]">UHID:</span>{' '}
              <strong>{patient?.uhid}</strong>
            </div>
            <div>
              <span className="text-[#64748B]">Age/Sex:</span>{' '}
              <strong>
                {patient?.age}Y / {patient?.gender}
              </strong>
            </div>
            <div>
              <span className="text-[#64748B]">Date:</span>{' '}
              <strong>{formatDate(getRelativeDateISO(0))}</strong>
            </div>
          </div>

          {/* Vitals & Diagnosis */}
          <div className="text-xs space-y-1.5">
            <p>
              <strong>Vitals:</strong> BP {bp} mmHg • Pulse {pulse} bpm • Temp{' '}
              {temp}°F • SpO2 {spo2}% • Wt {weight} kg
            </p>
            <p>
              <strong>Diagnosis:</strong> {diagnosis || '—'}
            </p>
          </div>

          {/* Rx Table */}
          <div>
            <p className="font-bold text-base text-[#0F766E] mb-2">Rx</p>
            {rxList.length === 0 ? (
              <p className="text-xs text-[#64748B]">No medicines added yet.</p>
            ) : (
              <table className="w-full text-left text-xs border border-[#E2E8F0]">
                <thead className="bg-[#F8FAFC]">
                  <tr>
                    <th className="p-2 border-b">Medicine</th>
                    <th className="p-2 border-b">Dosage</th>
                    <th className="p-2 border-b">Frequency</th>
                    <th className="p-2 border-b">Duration</th>
                    <th className="p-2 border-b">Instructions</th>
                  </tr>
                </thead>
                <tbody>
                  {rxList.map((r, i) => (
                    <tr key={i} className="border-b">
                      <td className="p-2 font-medium">{r.medicineName}</td>
                      <td className="p-2">{r.dosage}</td>
                      <td className="p-2">{r.frequency}</td>
                      <td className="p-2">{r.durationDays} days</td>
                      <td className="p-2">{r.instructions}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {selectedLabs.length > 0 && (
            <div className="text-xs">
              <strong>Investigations Advised:</strong> {selectedLabs.join(', ')}
            </div>
          )}

          {notes && (
            <div className="text-xs">
              <strong>Advice:</strong> {notes}
            </div>
          )}

          <div className="pt-6 flex justify-between items-end text-xs">
            <span>
              Follow-up: <strong>{formatDate(followUpDate)}</strong>
            </span>
            <div className="text-right">
              <p className="font-semibold">{doctor?.name}</p>
              <p className="text-[#64748B]">Signature</p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex justify-end gap-2 no-print">
          <Button variant="secondary" onClick={() => setPreviewOpen(false)}>
            Close
          </Button>
          <Button onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print Now
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export default function ConsultationPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-[#64748B]">
          Loading consultation desk...
        </div>
      }
    >
      <ConsultationContent />
    </Suspense>
  );
}
