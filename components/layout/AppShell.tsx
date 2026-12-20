'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Globe,
  LogOut,
  Menu,
  X,
  Building2,
} from 'lucide-react';
import { useHmsStore } from '@/lib/store/hmsStore';
import { TRANSLATIONS } from '@/lib/i18n/translations';
import { NAV_ITEMS, ROLE_LABELS } from './navigation';
import { Language, UserRole } from '@/types';
import { cn } from '@/lib/utils/cn';
import { ToastContainer } from '@/components/ui/ToastContainer';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const role = useHmsStore((s) => s.role);
  const userName = useHmsStore((s) => s.userName);
  const language = useHmsStore((s) => s.language);
  const sidebarCollapsed = useHmsStore((s) => s.sidebarCollapsed);
  const settings = useHmsStore((s) => s.settings);
  const loginAsRole = useHmsStore((s) => s.loginAsRole);
  const logout = useHmsStore((s) => s.logout);
  const setLanguage = useHmsStore((s) => s.setLanguage);
  const toggleSidebar = useHmsStore((s) => s.toggleSidebar);

  const t = TRANSLATIONS[language];
  const visibleNav = NAV_ITEMS.filter((item) => item.roles.includes(role));

  const isNavActive = (href: string) => {
    if (href === '/patients' && pathname.startsWith('/patients/new')) {
      return false;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleRoleSwitch = (nextRole: UserRole) => {
    loginAsRole(nextRole);
    router.push('/dashboard');
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen flex bg-[#F7F8FA] text-[#0F172A]">
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden no-print"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:sticky top-0 left-0 z-40 h-screen bg-white border-r border-[#E2E8F0] flex flex-col transition-all duration-200 no-print',
          sidebarCollapsed ? 'lg:w-[72px]' : 'lg:w-[248px]',
          mobileOpen ? 'translate-x-0 w-[248px]' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 border-b border-[#E2E8F0] flex items-center justify-between gap-2 shrink-0">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 min-w-0"
            onClick={() => setMobileOpen(false)}
          >
            <div className="h-9 w-9 rounded-[10px] bg-[#0F766E] text-white flex items-center justify-center shrink-0">
              <Activity className="h-5 w-5" strokeWidth={2} />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#0F172A] leading-tight truncate">
                  Stirox HMS
                </p>
                <p className="text-[11px] text-[#64748B] truncate">
                  Clinical Suite
                </p>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden h-8 w-8 rounded-lg flex items-center justify-center text-[#64748B] hover:bg-[#F1F5F9]"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={toggleSidebar}
            className="hidden lg:flex h-7 w-7 rounded-lg items-center justify-center text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.href);
            const label = t.nav[item.key];
            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={sidebarCollapsed ? label : undefined}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm font-medium transition-colors duration-150',
                  active
                    ? 'bg-[#F0FDFA] text-[#0F766E] border border-[#CCFBF1]'
                    : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] border border-transparent',
                  sidebarCollapsed && 'lg:justify-center lg:px-0'
                )}
              >
                <Icon
                  className={cn(
                    'h-[18px] w-[18px] shrink-0',
                    active ? 'text-[#0F766E]' : 'text-[#64748B]'
                  )}
                  strokeWidth={1.75}
                />
                {!sidebarCollapsed && <span className="truncate">{label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-[#E2E8F0] shrink-0">
          {!sidebarCollapsed ? (
            <div className="px-2 py-1.5 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0]">
              <p className="text-[11px] font-medium text-[#0F172A] truncate">
                {userName}
              </p>
              <p className="text-[11px] text-[#64748B]">
                Role: {ROLE_LABELS[role]}
              </p>
            </div>
          ) : null}
          <button
            type="button"
            onClick={handleLogout}
            className={cn(
              'mt-2 w-full flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-xs font-medium text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626] transition-colors cursor-pointer',
              sidebarCollapsed && 'lg:justify-center lg:px-0'
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            {!sidebarCollapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden h-9 w-9 rounded-[10px] border border-[#E2E8F0] flex items-center justify-center text-[#334155] hover:bg-[#F8FAFC]"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              {settings.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={settings.logoUrl}
                  alt={settings.name}
                  className="h-8 w-8 rounded-lg object-contain border border-[#E2E8F0] bg-white shrink-0"
                />
              ) : (
                <div className="hidden sm:flex h-8 w-8 rounded-lg bg-[#F1F5F9] text-[#0F766E] items-center justify-center shrink-0">
                  <Building2 className="h-4 w-4" strokeWidth={1.75} />
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#0F172A] truncate">
                  {settings.name}
                </p>
                <p className="hidden md:block text-[11px] text-[#64748B] truncate">
                  {settings.tagline}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Language Switcher */}
            <div
              className="hidden sm:flex items-center bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] p-0.5"
              role="group"
              aria-label="Language selector"
            >
              <Globe className="h-3.5 w-3.5 text-[#64748B] ml-2 mr-1" />
              {(
                [
                  { code: 'en', label: 'EN' },
                  { code: 'hi', label: 'हिंदी' },
                  { code: 'mr', label: 'मराठी' },
                ] as { code: Language; label: string }[]
              ).map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  className={cn(
                    'px-2 py-1 rounded-[8px] text-xs font-medium transition-colors cursor-pointer',
                    language === lang.code
                      ? 'bg-white text-[#0F766E] shadow-2xs border border-[#E2E8F0]'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  )}
                >
                  {lang.label}
                </button>
              ))}
            </div>

            {/* Role Switcher */}
            <div className="flex items-center gap-1.5">
              <label htmlFor="role-switcher" className="sr-only">
                Demo Role
              </label>
              <select
                id="role-switcher"
                value={role}
                onChange={(e) => handleRoleSwitch(e.target.value as UserRole)}
                className="h-9 px-3 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#0F172A] focus:outline-none focus:border-[#0F766E] cursor-pointer"
              >
                {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                  <option key={r} value={r}>
                    View as: {ROLE_LABELS[r]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-[#E2E8F0] bg-white px-6 py-3 text-xs text-[#64748B] flex flex-col sm:flex-row items-center justify-between gap-2 no-print">
          <span>
            <strong className="font-medium text-[#334155]">Stirox HMS</strong>{' '}
            by Stirox Technologies Pvt Ltd
          </span>
          <span>
            Demo Environment • {settings.name}
          </span>
        </footer>
      </div>

      <ToastContainer />
    </div>
  );
}
