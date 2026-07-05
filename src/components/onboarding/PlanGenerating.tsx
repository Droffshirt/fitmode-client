'use client';

import React, { useState, useEffect } from 'react';

export const PlanGenerating: React.FC = () => {
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);

  const steps = [
    'Analyzing target muscles & goals...',
    'Reviewing equipment compatibility...',
    'Calculating 8-week progressive overload volume...',
    'Filtering spine-safe & injury-preventative splits...',
    'Assembling custom coach dashboard credentials...',
    'Almost ready! Finalizing your blueprint... 🔥'
  ];

  useEffect(() => {
    const stepInterval = setInterval(() => {
      setStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 1800);

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 1;
      });
    }, 100);

    return () => {
      clearInterval(stepInterval);
      clearInterval(progressInterval);
    };
  }, []);

  return (
    <div className="container animate-fade-in" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
      <div className="glow pulsing-glow" style={{ width: '220px', height: '220px', background: 'radial-gradient(circle, rgba(6,182,212,0.2) 0%, transparent 70%)' }}></div>

      <div style={{ marginBottom: '32px', position: 'relative' }}>
        <div style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          border: '4px solid rgba(255, 255, 255, 0.05)',
          borderTopColor: 'var(--primary)',
          animation: 'spin 1.2s linear infinite',
          margin: '0 auto 24px'
        }}></div>
        <span style={{ fontSize: '3rem', display: 'block', marginBottom: '8px' }}>🤖</span>
      </div>

      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, marginBottom: '12px' }}>
        Building Your Transformation Blueprint
      </h3>
      
      <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', height: '48px', margin: '0 auto 24px', maxWidth: '80%', transition: 'var(--transition)' }}>
        {steps[step]}
      </p>

      <div style={{ width: '100%', maxWidth: '280px', background: 'rgba(255,255,255,0.05)', height: '6px', borderRadius: '10px', overflow: 'hidden', margin: '0 auto 12px' }}>
        <div style={{ width: `${progress}%`, background: 'linear-gradient(90deg, var(--primary) 0%, var(--accent) 100%)', height: '100%', transition: 'width 0.1s linear' }}></div>
      </div>

      <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600 }}>
        {progress}% Completed
      </span>

      <style jsx global>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
export default PlanGenerating;
