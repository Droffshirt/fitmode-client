'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '../../lib/auth';

interface AppHeaderProps {
  streak?: number;
}

export const AppHeader: React.FC<AppHeaderProps> = ({ streak = 0 }) => {
  const { user, logout } = useAuth();

  return (
    <header
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '16px 0',
        marginBottom: '24px',
        borderBottom: '1px solid var(--border)',
        zIndex: 10
      }}
    >
      <Link
        href={user?.role === 'COACH' || user?.role === 'ADMIN' ? '/clients' : '/dashboard'}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          textDecoration: 'none',
          color: 'inherit',
          cursor: 'pointer'
        }}
      >
        <div style={{
          width: '28px',
          height: '28px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
        }}></div>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.25rem', letterSpacing: '-0.02em' }}>
          FIT<span className="text-gradient-cyan">MODE</span>
        </span>
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {streak > 0 && (
          <div className="glass" style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600, borderColor: 'orange' }}>
            <span>🔥</span> {streak} Day Streak
          </div>
        )}
        <button
          onClick={logout}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-muted)',
            fontSize: '0.85rem',
            cursor: 'pointer',
            padding: '4px'
          }}
        >
          Sign Out
        </button>
      </div>
    </header>
  );
};
export default AppHeader;
