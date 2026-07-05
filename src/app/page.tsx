'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '../lib/auth';

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="container animate-fade-in" style={{ justifyContent: 'center', minHeight: '100vh', position: 'relative' }}>
      {/* Background Glows */}
      <div className="glow pulsing-glow" style={{ top: '15%', left: '5%' }}></div>
      <div className="glow pulsing-glow" style={{ bottom: '20%', right: '5%', background: 'radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 70%)' }}></div>

      <header style={{ display: 'flex', justifyContent: 'center', marginBottom: '40px', zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
            boxShadow: '0 0 15px rgba(6,182,212,0.4)'
          }}></div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.6rem', letterSpacing: '-0.03em' }}>
            FIT<span className="text-gradient-cyan">MODE</span>
          </span>
        </div>
      </header>

      <main style={{ textAlign: 'center', zIndex: 1, marginBottom: '60px' }}>
        <h1 className="page-title" style={{ fontSize: '2.6rem', lineHeight: '1.1', marginBottom: '16px' }}>
          Fitness that finally <br />
          <span className="text-gradient-cyan">feels manageable.</span>
        </h1>
        
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: '1.6', marginBottom: '32px', padding: '0 20px' }}>
          Say goodbye to complex workout databases. Get structured 8-week splits, simple progression mechanics, and real accountability.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%', maxWidth: '320px', margin: '0 auto' }}>
          {user ? (
            <Link href={user.role === 'COACH' ? '/clients' : user.onboardingComplete ? '/dashboard' : '/onboarding'} className="btn btn-primary">
              Go to my Dashboard
            </Link>
          ) : (
            <>
              <Link href="/register" className="btn btn-primary">
                Start My Plan
              </Link>
              <Link href="/login" className="btn btn-secondary">
                I already have an account
              </Link>
            </>
          )}
        </div>
      </main>

      <footer style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 'auto', zIndex: 1 }}>
        <p>© 2026 Fitmode. Built for transformations. 💪</p>
      </footer>
    </div>
  );
}
