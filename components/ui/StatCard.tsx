import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  tone?: 'teal' | 'amber' | 'slate' | 'emerald';
  onClick?: () => void;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'teal',
  onClick,
}: StatCardProps) {
  const tones = {
    teal: 'bg-[#F0FDFA] text-[#0F766E] border-[#CCFBF1]',
    amber: 'bg-[#FEF3C7] text-[#D97706] border-[#FDE68A]',
    slate: 'bg-[#F1F5F9] text-[#334155] border-[#E2E8F0]',
    emerald: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        'bg-white border border-[#E2E8F0] rounded-[12px] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-150',
        onClick && 'cursor-pointer hover:border-[#0F766E]/40 hover:shadow-sm'
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#64748B] truncate">{title}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-[#0F172A] tabular-nums">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1.5 text-xs text-[#64748B] truncate">{subtitle}</p>
          )}
        </div>
        <div
          className={cn(
            'h-10 w-10 rounded-[10px] border flex items-center justify-center shrink-0',
            tones[tone]
          )}
        >
          <Icon className="h-5 w-5" strokeWidth={1.75} />
        </div>
      </div>
    </div>
  );
}
