'use client';

import React, { useState } from 'react';
import { Save, Upload, Building2 } from 'lucide-react';
import { useHmsStore } from '@/lib/store/hmsStore';
import { updateDepartmentFee, updateSettings } from '@/lib/services';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function SettingsPage() {
  const settings = useHmsStore((s) => s.settings);
  const departments = useHmsStore((s) => s.departments);
  const addToast = useHmsStore((s) => s.addToast);

  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, logoUrl: String(reader.result) }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSettings(form);
      addToast({
        title: 'Hospital settings saved',
        description: `${form.name} profile updated across topbar & printouts.`,
        variant: 'success',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleFeeChange = async (deptId: string, fee: number) => {
    await updateDepartmentFee(deptId, fee);
    addToast({
      title: 'OPD fee updated',
      variant: 'success',
    });
  };

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Hospital Settings"
        subtitle="Customize hospital name, logo, GSTIN, and department fee structure"
      />

      <form onSubmit={handleSaveProfile}>
        <Card>
          <CardHeader>
            <CardTitle>Hospital Profile & Letterhead</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Logo Upload Preview */}
            <div className="flex items-center gap-4 pb-3 border-b border-[#E2E8F0]">
              {form.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={form.logoUrl}
                  alt="Hospital Logo"
                  className="h-14 w-14 rounded-xl object-contain border border-[#E2E8F0] bg-white"
                />
              ) : (
                <div className="h-14 w-14 rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] text-[#0F766E] flex items-center justify-center">
                  <Building2 className="h-6 w-6" />
                </div>
              )}
              <div>
                <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-xs font-medium text-[#0F172A] cursor-pointer">
                  <Upload className="h-3.5 w-3.5 text-[#0F766E]" />
                  Upload Hospital Logo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
                <p className="mt-1 text-[11px] text-[#64748B]">
                  Appears in the top navigation bar and printed prescriptions/invoices.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#334155] mb-1">
                  Hospital Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full h-10 px-3.5 text-sm border border-[#E2E8F0] rounded-[10px]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#334155] mb-1">
                  Tagline / Accreditation
                </label>
                <input
                  type="text"
                  value={form.tagline}
                  onChange={(e) =>
                    setForm({ ...form, tagline: e.target.value })
                  }
                  className="w-full h-10 px-3.5 text-sm border border-[#E2E8F0] rounded-[10px]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1">
                  Address
                </label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) =>
                    setForm({ ...form, address: e.target.value })
                  }
                  className="w-full h-10 px-3.5 text-sm border border-[#E2E8F0] rounded-[10px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-[10px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">
                    Pincode
                  </label>
                  <input
                    type="text"
                    value={form.pincode}
                    onChange={(e) =>
                      setForm({ ...form, pincode: e.target.value })
                    }
                    className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-[10px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1">
                  Phone
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full h-10 px-3.5 text-sm border border-[#E2E8F0] rounded-[10px]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1">
                  GSTIN
                </label>
                <input
                  type="text"
                  value={form.gstin}
                  onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                  className="w-full h-10 px-3.5 text-sm border border-[#E2E8F0] rounded-[10px] font-mono"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <Button type="submit" loading={saving}>
                <Save className="h-4 w-4" />
                Save Hospital Profile
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>

      {/* Department Fee Structure */}
      <Card>
        <CardHeader>
          <CardTitle>Departments & Standard OPD Fee Structure</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs text-[#64748B]">
              <tr>
                <th className="px-5 py-3 font-semibold">Department</th>
                <th className="px-5 py-3 font-semibold">Code</th>
                <th className="px-5 py-3 font-semibold">OPD Fee (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {departments.map((dept) => (
                <tr key={dept.id}>
                  <td className="px-5 py-3 font-medium text-[#0F172A]">
                    {dept.name}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-[#64748B]">
                    {dept.code}
                  </td>
                  <td className="px-5 py-3">
                    <input
                      type="number"
                      min={0}
                      step={50}
                      defaultValue={dept.opdFee}
                      onBlur={(e) =>
                        handleFeeChange(dept.id, Number(e.target.value) || 0)
                      }
                      className="w-28 h-8 px-2.5 text-sm border border-[#E2E8F0] rounded-lg"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
