'use client';

import { useState, useEffect } from 'react';

const STATUS_MESSAGES = [
  'Analyzing CSV structure...',
  'Mapping fields to CRM format...',
  'Extracting lead information...',
  'Validating data integrity...',
  'Almost done...',
];

export default function ProgressIndicator() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % STATUS_MESSAGES.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-bg-card border border-border-main rounded-xl shadow-xl px-6 py-9 sm:px-10 sm:py-12 max-w-[500px] mx-auto flex flex-col items-center gap-7 text-center animate-[scaleIn_0.4s_ease-out_forwards] relative overflow-hidden backdrop-blur-md before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_top_center,var(--color-accent-glow)_0%,transparent_60%)] before:pointer-events-none">
      <div className="relative w-16 h-16">
        <svg className="w-16 h-16 animate-[spin_1.2s_linear_infinite]" viewBox="0 0 50 50">
          <circle
            className="stroke-accent stroke-[round] animate-[spinnerDash_1.5s_ease-in-out_infinite]"
            cx="25"
            cy="25"
            r="20"
            fill="none"
            strokeWidth="4"
          />
        </svg>
      </div>

      <h2 className="text-lg sm:text-xl font-bold text-text-primary relative">Processing your data with AI...</h2>

      <p className="text-sm text-text-secondary min-h-[20px] transition-opacity duration-300 relative" key={messageIndex}>
        {STATUS_MESSAGES[messageIndex]}
      </p>

      <div className="w-full h-1 rounded-sm bg-bg-secondary overflow-hidden relative">
        <div className="absolute inset-0 rounded-sm bg-[linear-gradient(90deg,var(--color-accent)_0%,var(--color-accent-hover)_30%,var(--color-accent)_60%,var(--color-accent-hover)_100%)] bg-[length:200%_100%] animate-[shimmer_2s_linear_infinite]" />
      </div>

      <div className="flex gap-1.5 relative">
        <span className="w-2 h-2 rounded-full bg-accent animate-[dotPulse_1.5s_ease-in-out_infinite]" />
        <span className="w-2 h-2 rounded-full bg-accent animate-[dotPulse_1.5s_ease-in-out_infinite] [animation-delay:0.2s]" />
        <span className="w-2 h-2 rounded-full bg-accent animate-[dotPulse_1.5s_ease-in-out_infinite] [animation-delay:0.4s]" />
      </div>
    </div>
  );
}
