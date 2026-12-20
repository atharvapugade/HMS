import React from 'react';
import { cn } from '@/lib/utils/cn';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-[8px] bg-[#E2E8F0]/70',
        className
      )}
    />
  );
}
