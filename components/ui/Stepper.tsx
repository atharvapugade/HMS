import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface StepperProps {
  steps: string[];
  currentStep: number; // 0-indexed
  className?: string;
}

export function Stepper({ steps, currentStep, className }: StepperProps) {
  return (
    <nav aria-label="Progress" className={cn('w-full', className)}>
      <ol className="flex items-center w-full">
        {steps.map((label, idx) => {
          const isCompleted = idx < currentStep;
          const isCurrent = idx === currentStep;
          const isLast = idx === steps.length - 1;

          return (
            <li
              key={label}
              className={cn('flex items-center', !isLast && 'flex-1')}
            >
              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={cn(
                    'h-7 w-7 rounded-full text-xs font-semibold flex items-center justify-center border transition-colors',
                    isCompleted
                      ? 'bg-[#0F766E] border-[#0F766E] text-white'
                      : isCurrent
                      ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                      : 'bg-white border-[#CBD5E1] text-[#64748B]'
                  )}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                </span>
                <span
                  className={cn(
                    'text-xs font-medium hidden sm:inline',
                    isCurrent || isCompleted
                      ? 'text-[#0F172A]'
                      : 'text-[#64748B]'
                  )}
                >
                  {label}
                </span>
              </div>
              {!isLast && (
                <div
                  className={cn(
                    'h-[2px] flex-1 mx-2 sm:mx-3 rounded-full transition-colors',
                    isCompleted ? 'bg-[#0F766E]' : 'bg-[#E2E8F0]'
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
