'use client';

import { AppStep } from '@/types';
import styles from './StepIndicator.module.css';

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
    <div className={styles.container}>
      {STEPS.map((step, index) => {
        const isActive = index === currentIndex;
        const isCompleted = index < currentIndex;

        return (
          <div key={step.key} style={{ display: 'contents' }}>
            <div className={styles.step}>
              <div
                className={`${styles.circle} ${isActive ? styles.circleActive : ''} ${isCompleted ? styles.circleCompleted : ''}`}
              >
                {isCompleted ? (
                  <svg className={styles.checkIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  index + 1
                )}
              </div>
              <span
                className={`${styles.label} ${isActive ? styles.labelActive : ''} ${isCompleted ? styles.labelCompleted : ''}`}
              >
                {step.label}
              </span>
            </div>
            {index < STEPS.length - 1 && (
              <div
                className={`${styles.connector} ${index < currentIndex ? styles.connectorCompleted : ''}`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
