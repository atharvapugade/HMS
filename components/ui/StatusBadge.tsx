import React from 'react';
import { cn } from '@/lib/utils/cn';

export type BadgeTone =
  | 'teal'
  | 'emerald'
  | 'amber'
  | 'red'
  | 'sky'
  | 'slate';

const TONE_MAP: Record<BadgeTone, { pill: string; dot: string }> = {
  teal: {
    pill: 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]',
    dot: 'bg-[#0F766E]',
  },
  emerald: {
    pill: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
    dot: 'bg-[#059669]',
  },
  amber: {
    pill: 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]',
    dot: 'bg-[#D97706]',
  },
  red: {
    pill: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
    dot: 'bg-[#DC2626]',
  },
  sky: {
    pill: 'bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD]',
    dot: 'bg-[#0284C7]',
  },
  slate: {
    pill: 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]',
    dot: 'bg-[#64748B]',
  },
};

export function inferStatusTone(status: string): BadgeTone {
  const s = status.toLowerCase();
  if (
    s.includes('paid') ||
    s.includes('completed') ||
    s.includes('available') ||
    s.includes('ready') ||
    s.includes('normal') ||
    s.includes('active')
  ) {
    return 'emerald';
  }
  if (
    s.includes('in consultation') ||
    s.includes('in opd') ||
    s.includes('checked-in') ||
    s.includes('in progress') ||
    s.includes('sample collected')
  ) {
    return 'teal';
  }
  if (
    s.includes('pending') ||
    s.includes('partial') ||
    s.includes('cleaning') ||
    s.includes('reserved') ||
    s.includes('low') ||
    s.includes('expiring') ||
    s.includes('ordered') ||
    s.includes('in ot')
  ) {
    return 'amber';
  }
  if (
    s.includes('due') ||
    s.includes('cancelled') ||
    s.includes('occupied') ||
    s.includes('high') ||
    s.includes('emergency') ||
    s.includes('out of stock')
  ) {
    return 'red';
  }
  if (s.includes('booked') || s.includes('new')) {
    return 'sky';
  }
  return 'slate';
}

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  className?: string;
}

export function StatusBadge({ label, tone, className }: StatusBadgeProps) {
  const resolved = tone ?? inferStatusTone(label);
  const styles = TONE_MAP[resolved];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap',
        styles.pill,
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', styles.dot)} />
      {label}
    </span>
  );
}
