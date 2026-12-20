'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserPlus, CalendarPlus, CheckCircle2 } from 'lucide-react';
import { useHmsStore } from '@/lib/store/hmsStore';
import { createPatient } from '@/lib/services';
import { generateUHID } from '@/lib/utils/format';
import { BloodGroup, Gender, PaymentType } from '@/types';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function NewPatientPage() {
  const router = useRouter();
  const patientsCount = useHmsStore((s) => s.patients.length);
  const addToast = useHmsStore((s) => s.addToast);

  const previewUhid = generateUHID(patientsCount);

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<Gender>('Male');
  const [phone, setPhone] = useState('+91 ');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('B+');
  const [abhaId, setAbhaId] = useState('');
  const [aadhaarLast4, setAadhaarLast4] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Pune');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('+91 ');
  const [paymentType, setPaymentType] = useState<PaymentType>('UPI');
  const [insuranceProvider, setInsuranceProvider] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSave = async (bookAfter: boolean) => {
    if (!name.trim() || !age || !phone.trim()) {
      addToast({
        title: 'Required fields missing',
        description: 'Please enter patient name, age, and phone number.',
        variant: 'warning',
      });
      return;
    }

    setSubmitting(true);
    try {
      const created = await createPatient({
        name: name.trim(),
        age: Number(age),
        gender,
        phone: phone.trim(),
        abhaId: abhaId.trim() || undefined,
        maskedAadhaar: `XXXX XXXX ${aadhaarLast4.trim().padStart(4, '0').slice(-4)}`,
        bloodGroup,
        address: address.trim() || 'Kothrud',
        city: city.trim() || 'Pune',
        emergencyContactName: emergencyName.trim() || 'Family Member',
        emergencyContactPhone: emergencyPhone.trim() || phone.trim(),
        paymentType,
        insuranceProvider:
          paymentType === 'Insurance' || paymentType === 'TPA'
            ? insuranceProvider.trim() || 'Star Health'
            : undefined,
      });

      addToast({
        title: 'Patient registered',
        description: `${created.name} (${created.uhid}) added successfully.`,
        variant: 'success',
      });

      if (bookAfter) {
        router.push(`/appointments?bookFor=${created.id}`);
      } else {
        router.push(`/patients/${created.id}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader
        title="New Patient Registration"
        subtitle="Fast single-page registration with auto-generated UHID"
        backHref="/patients"
        backLabel="All Patients"
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave(false);
        }}
        className="space-y-6"
      >
        {/* UHID Banner */}
        <div className="bg-[#F0FDFA] border border-[#99F6E4] rounded-[12px] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-[#0F766E]" />
            <div>
              <p className="text-xs font-medium text-[#0F766E]">
                Auto-generated UHID
              </p>
              <p className="text-base font-semibold text-[#0F172A] tracking-wide">
                {previewUhid}
              </p>
            </div>
          </div>
          <span className="text-xs text-[#334155]">
            Assigned automatically upon saving
          </span>
        </div>

        {/* Basic Demographics */}
        <Card>
          <CardHeader>
            <CardTitle>Patient Demographics</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rajeshwar Kulkarni"
                className="w-full h-10 px-3.5 text-sm border border-[#E2E8F0] rounded-[10px] focus:outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1.5">
                  Age (Yrs) *
                </label>
                <input
                  type="number"
                  min={0}
                  max={120}
                  required
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="34"
                  className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-[10px] focus:outline-none focus:border-[#0F766E]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1.5">
                  Gender *
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as Gender)}
                  className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-[10px] bg-white focus:outline-none focus:border-[#0F766E]"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                Mobile Number (+91) *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98220 12345"
                className="w-full h-10 px-3.5 text-sm border border-[#E2E8F0] rounded-[10px] focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                Blood Group
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-[10px] bg-white focus:outline-none focus:border-[#0F766E]"
              >
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                Aadhaar Last 4 Digits
              </label>
              <input
                type="text"
                maxLength={4}
                value={aadhaarLast4}
                onChange={(e) => setAadhaarLast4(e.target.value.replace(/\D/g, ''))}
                placeholder="e.g. 4821"
                className="w-full h-10 px-3.5 text-sm border border-[#E2E8F0] rounded-[10px] focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                ABHA ID (Ayushman Bharat Health Account — Optional)
              </label>
              <input
                type="text"
                value={abhaId}
                onChange={(e) => setAbhaId(e.target.value)}
                placeholder="14-XXXX-XXXX-XXXX"
                className="w-full h-10 px-3.5 text-sm border border-[#E2E8F0] rounded-[10px] focus:outline-none focus:border-[#0F766E]"
              />
            </div>
          </CardContent>
        </Card>

        {/* Address, Emergency & Billing */}
        <Card>
          <CardHeader>
            <CardTitle>Address, Emergency Contact & Payment</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                Address / Locality
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Flat 402, Paud Road, Kothrud"
                className="w-full h-10 px-3.5 text-sm border border-[#E2E8F0] rounded-[10px] focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                City
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Pune"
                className="w-full h-10 px-3.5 text-sm border border-[#E2E8F0] rounded-[10px] focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                Emergency Contact Name
              </label>
              <input
                type="text"
                value={emergencyName}
                onChange={(e) => setEmergencyName(e.target.value)}
                placeholder="Spouse / Parent / Guardian"
                className="w-full h-10 px-3.5 text-sm border border-[#E2E8F0] rounded-[10px] focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                Emergency Contact Phone
              </label>
              <input
                type="tel"
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                placeholder="+91 98220 54321"
                className="w-full h-10 px-3.5 text-sm border border-[#E2E8F0] rounded-[10px] focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                Preferred Payment Type
              </label>
              <select
                value={paymentType}
                onChange={(e) => setPaymentType(e.target.value as PaymentType)}
                className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-[10px] bg-white focus:outline-none focus:border-[#0F766E]"
              >
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="Insurance">Insurance</option>
                <option value="Ayushman Bharat">Ayushman Bharat (PM-JAY)</option>
                <option value="TPA">TPA</option>
              </select>
            </div>

            {(paymentType === 'Insurance' || paymentType === 'TPA') && (
              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1.5">
                  Insurance / TPA Provider
                </label>
                <input
                  type="text"
                  value={insuranceProvider}
                  onChange={(e) => setInsuranceProvider(e.target.value)}
                  placeholder="e.g. Star Health, HDFC ERGO, Medi Assist"
                  className="w-full h-10 px-3.5 text-sm border border-[#E2E8F0] rounded-[10px] focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => router.push('/patients')}
          >
            Cancel
          </Button>
          <Button type="submit" variant="secondary" loading={submitting}>
            <UserPlus className="h-4 w-4" />
            Save Patient
          </Button>
          <Button
            type="button"
            loading={submitting}
            onClick={() => handleSave(true)}
          >
            <CalendarPlus className="h-4 w-4" />
            Save & Book Appointment
          </Button>
        </div>
      </form>
    </div>
  );
}
