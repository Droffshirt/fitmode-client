'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export const BottomNav: React.FC = () => {
  const pathname = usePathname();

  const navItems = [
    { label: 'Home', path: '/dashboard', icon: '🏠' },
    { label: 'Progress', path: '/progress', icon: '📈' },
    { label: 'Profile', path: '/profile', icon: '👤' },
  ];

  return (
    <nav
      className="glass"
      style={{
        position: 'fixed',
        bottom: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100%',
        maxWidth: '480px',
        height: '64px',
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        borderRadius: '24px 24px 0 0',
        borderBottom: 'none',
        padding: '0 16px',
        zIndex: 100,
        boxShadow: '0 -8px 24px rgba(0,0,0,0.3)',
        background: 'rgba(10, 15, 26, 0.9)'
      }}
    >
      {navItems.map((item) => {
        const isActive = pathname === item.path;
        return (
          <Link
            key={item.path}
            href={item.path}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              color: isActive ? 'var(--primary)' : 'var(--text-muted)',
              fontSize: '0.75rem',
              fontWeight: isActive ? 600 : 400,
              textDecoration: 'none',
              transition: 'var(--transition)',
              width: '60px'
            }}
          >
            <span style={{ fontSize: '1.25rem', transform: isActive ? 'scale(1.15)' : 'scale(1)', transition: 'var(--transition)' }}>
              {item.icon}
            </span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};
export default BottomNav;
