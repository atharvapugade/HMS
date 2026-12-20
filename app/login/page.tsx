'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Activity,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  Pill,
  FlaskConical,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { useHmsStore } from '@/lib/store/hmsStore';
import { UserRole } from '@/types';
import { Button } from '@/components/ui/Button';

const DEMO_ROLES: {
  role: UserRole;
  label: string;
  subtitle: string;
  icon: React.ElementType;
}[] = [
  {
    role: 'admin',
    label: 'Admin',
    subtitle: 'Full hospital view',
    icon: ShieldCheck,
  },
  {
    role: 'doctor',
    label: 'Doctor',
    subtitle: 'OPD, Rx & IPD',
    icon: Stethoscope,
  },
  {
    role: 'receptionist',
    label: 'Receptionist',
    subtitle: 'Registration & Billing',
    icon: UserCheck,
  },
  {
    role: 'pharmacist',
    label: 'Pharmacist',
    subtitle: 'Inventory & Dispense',
    icon: Pill,
  },
  {
    role: 'lab_tech',
    label: 'Lab Technician',
    subtitle: 'Samples & Reports',
    icon: FlaskConical,
  },
];

export default function LoginPage() {
  const router = useRouter();
  const loginAsRole = useHmsStore((s) => s.loginAsRole);
  const settings = useHmsStore((s) => s.settings);

  const [email, setEmail] = useState('admin@shreesaihospital.in');
  const [password, setPassword] = useState('demo1234');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      loginAsRole('admin');
      router.push('/dashboard');
    }, 250);
  };

  const handleRoleDemo = (role: UserRole) => {
    loginAsRole(role);
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F7F8FA]">
      {/* Left Brand Panel */}
      <div className="lg:w-[46%] bg-[#0F766E] text-white p-8 sm:p-12 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-[10px] bg-white/15 border border-white/20 flex items-center justify-center">
              <Activity className="h-5 w-5 text-white" strokeWidth={2} />
            </div>
            <div>
              <p className="text-lg font-semibold tracking-tight">Stirox HMS</p>
              <p className="text-xs text-teal-100">by Stirox Technologies Pvt Ltd</p>
            </div>
          </div>

          <div className="mt-12 max-w-md">
            <span className="inline-block px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-teal-50">
              Demo Hospital: {settings.name}
            </span>
            <h1 className="mt-4 text-2xl sm:text-3xl font-semibold tracking-tight leading-snug">
              Calm, reliable operations for Indian hospitals.
            </h1>
            <p className="mt-3 text-sm text-teal-100 leading-relaxed">
              Designed for reception desks, nursing stations, doctors, pharmacy,
              and diagnostic labs to work together without clutter.
            </p>

            <ul className="mt-8 space-y-3 text-sm text-teal-50">
              {[
                'UHID & ABHA-ready patient registration in under 30 seconds',
                'Live OPD token queue with waiting-room display mode',
                'GST-compliant billing with Cash, UPI, Card & TPA split',
                'Visual IPD ward & bed map, pharmacy stock & lab reporting',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-teal-200 mt-0.5 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/15 flex items-center justify-between text-xs text-teal-100">
          <span>Stirox HMS v2.4</span>
          <span>by Stirox Technologies</span>
        </div>
      </div>

      {/* Right Sign-in Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 sm:p-8 shadow-xs">
            <h2 className="text-xl font-semibold text-[#0F172A]">
              Sign in to Stirox HMS
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              Enter your staff credentials or choose a demo role below.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-medium text-[#334155] mb-1.5"
                >
                  Staff Email or ID
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 px-3.5 text-sm bg-white border border-[#E2E8F0] rounded-[10px] text-[#0F172A] focus:outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-medium text-[#334155] mb-1.5"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-10 px-3.5 text-sm bg-white border border-[#E2E8F0] rounded-[10px] text-[#0F172A] focus:outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15"
                />
              </div>

              <Button
                type="submit"
                loading={loading}
                className="w-full"
                size="lg"
              >
                Sign in as Admin
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <div className="mt-7 pt-6 border-t border-[#E2E8F0]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-3">
                Try demo as
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {DEMO_ROLES.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.role}
                      type="button"
                      onClick={() => handleRoleDemo(item.role)}
                      className="flex items-center gap-2.5 p-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F0FDFA] hover:border-[#0F766E]/40 text-left transition-colors cursor-pointer group"
                    >
                      <div className="h-8 w-8 rounded-lg bg-white border border-[#E2E8F0] group-hover:border-[#99F6E4] flex items-center justify-center text-[#0F766E] shrink-0">
                        <Icon className="h-4 w-4" strokeWidth={1.75} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#0F172A] truncate">
                          {item.label}
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate">
                          {item.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-[#64748B]">
            Stirox HMS • Built by Stirox Technologies Pvt Ltd
          </p>
        </div>
      </div>
    </div>
  );
}
