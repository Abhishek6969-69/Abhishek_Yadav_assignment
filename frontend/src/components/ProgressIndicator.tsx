'use client';

import { useState, useEffect } from 'react';
import styles from './ProgressIndicator.module.css';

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
    <div className={styles.container}>
      <div className={styles.spinnerWrapper}>
        <svg className={styles.spinner} viewBox="0 0 50 50">
          <circle
            className={styles.spinnerCircle}
            cx="25"
            cy="25"
            r="20"
            fill="none"
            strokeWidth="4"
          />
        </svg>
      </div>

      <h2 className={styles.heading}>Processing your data with AI...</h2>

      <p className={styles.statusText} key={messageIndex}>
        {STATUS_MESSAGES[messageIndex]}
      </p>

      <div className={styles.progressBar}>
        <div className={styles.progressBarFill} />
      </div>

      <div className={styles.dots}>
        <span className={styles.dot} />
        <span className={styles.dot} />
        <span className={styles.dot} />
      </div>
    </div>
  );
}
