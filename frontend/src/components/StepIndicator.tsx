'use client';

import { AppStep } from '@/types';

interface StepIndicatorProps {
  currentStep: AppStep;
}

const STEPS: { key: AppStep; label: string }[] = [
  { key: 'upload', label: 'Upload' },
  { key: 'preview', label: 'Preview' },
  { key: 'processing', label: 'Processing' },
  { key: 'results', label: 'Results' },
];

const STEP_ORDER: Record<AppStep, number> = {
  upload: 0,
  preview: 1,
  processing: 2,
  results: 3,
};

export default function StepIndicator({ currentStep }: StepIndicatorProps) {
  const currentIndex = STEP_ORDER[currentStep];

  return (
    <div className="flex items-center justify-center gap-0 px-6 py-4 max-w-[700px] mx-auto sm:px-4 sm:py-6">
      {STEPS.map((step, index) => {
        const isActive = index === currentIndex;
        const isCompleted = index < currentIndex;

        return (
          <div key={step.key} style={{ display: 'contents' }}>
            <div className="flex flex-col items-center gap-2 relative z-10">
              <div
                className={`w-[34px] h-[34px] text-xs sm:w-10 sm:h-10 sm:text-sm rounded-full flex items-center justify-center font-semibold transition-all duration-400 ease-[cubic-bezier(0.4,0,0.2,1)] border-2 relative ${
                  isActive
                    ? 'bg-accent border-accent text-white shadow-[0_0_0_4px_var(--color-accent-glow),var(--shadow-md)] scale-110'
                    : isCompleted
                    ? 'bg-accent border-accent text-white'
                    : 'border-border-main bg-bg-card text-text-tertiary'
                }`}
              >
                {isCompleted ? (
                  <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  index + 1
                )}
              </div>
              <span
                className={`hidden sm:block text-xs transition-colors duration-300 whitespace-nowrap ${
                  isActive
                    ? 'text-accent font-semibold'
                    : isCompleted
                    ? 'text-text-secondary font-medium'
                    : 'text-text-tertiary font-medium'
                }`}
              >
                {step.label}
              </span>
            </div>
            {index < STEPS.length - 1 && (
              <div
                className={`flex-1 h-[2px] min-w-[24px] sm:min-w-10 -mx-[2px] mb-0 sm:mb-7 transition-colors duration-400 rounded-[1px] ${
                  index < currentIndex ? 'bg-accent' : 'bg-border-main'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
