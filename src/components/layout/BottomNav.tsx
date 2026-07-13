'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../../lib/auth';

export const BottomNav: React.FC = () => {
  const pathname = usePathname();
  const { user } = useAuth();
  
  const [isVisible, setIsVisible] = useState(true);
  const [isFocused, setIsFocused] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Determine if user reached bottom of page
      const isAtBottom = window.innerHeight + currentScrollY >= document.documentElement.scrollHeight - 30;

      if (isAtBottom) {
        setIsVisible(true);
      } else if (currentScrollY > lastScrollY.current && currentScrollY > 64) {
        // Scrolling down - hide nav
        setIsVisible(false);
      } else if (currentScrollY < lastScrollY.current) {
        // Scrolling up - show nav
        setIsVisible(true);
      }
      
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    // Detect visual viewport changes (useful for mobile keyboard detection)
    const handleViewportChange = () => {
      if (window.visualViewport) {
        // If layout viewport is significantly larger than visual viewport, keyboard is likely open
        const isKeyboardUp = window.visualViewport.height < window.innerHeight * 0.85;
        setKeyboardOpen(isKeyboardUp);
      }
    };

    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.contentEditable === 'true')) {
        setKeyboardOpen(true);
      }
    };

    const handleFocusOut = () => {
      // Small timeout to allow next element to focus before triggering state change
      setTimeout(() => {
        const activeEl = document.activeElement as HTMLElement | null;
        if (!activeEl || (activeEl.tagName !== 'INPUT' && activeEl.tagName !== 'TEXTAREA' && activeEl.contentEditable !== 'true')) {
          setKeyboardOpen(false);
        }
      }, 50);
    };

    window.visualViewport?.addEventListener('resize', handleViewportChange);
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);

    return () => {
      window.visualViewport?.removeEventListener('resize', handleViewportChange);
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Spacebar') {
        const activeEl = document.activeElement as HTMLElement | null;
        const isTyping = activeEl && (
          activeEl.tagName === 'INPUT' || 
          activeEl.tagName === 'TEXTAREA' || 
          activeEl.contentEditable === 'true'
        );
        if (!isTyping) {
          setIsVisible(true);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // If mouse is near the bottom of the viewport (within 50px)
      if (e.clientY >= window.innerHeight - 50) {
        setIsVisible(true);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const userNavItems = [
    { label: 'Home', path: '/dashboard', icon: '🏠' },
    { label: 'Workouts', path: '/workouts', icon: '💪' },
    { label: 'Exercises', path: '/exercises', icon: '🔥' },
    { label: 'Progress', path: '/progress', icon: '📈' },
    { label: 'Profile', path: '/profile', icon: '👤' },
  ];

  const coachNavItems = [
    { label: 'Clients', path: '/clients', icon: '👥' },
    { label: 'Workouts', path: '/coach/workouts', icon: '🛠️' },
    { label: 'Exercises', path: '/coach/exercises', icon: '🏋️' },
    { label: 'Profile', path: '/profile', icon: '👤' },
  ];

  const navItems = user?.role === 'COACH' || user?.role === 'ADMIN' ? coachNavItems : userNavItems;

  const showNav = (isVisible || isFocused) && !keyboardOpen;

  return (
    <nav
      className="glass"
      role="navigation"
      aria-label="Main navigation"
      onFocus={() => setIsFocused(true)}
      onBlur={() => {
        // Small delay to check if focus moved to another child within the nav
        setTimeout(() => {
          if (!document.activeElement || !document.querySelector('nav')?.contains(document.activeElement)) {
            setIsFocused(false);
          }
        }, 10);
      }}
      style={{
        position: 'fixed',
        bottom: 0,
        left: '50%',
        transform: `translate(-50%, ${showNav ? '0' : '100%'})`,
        width: '100%',
        maxWidth: '480px',
        height: 'calc(64px + env(safe-area-inset-bottom, 0px))',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        borderRadius: '24px 24px 0 0',
        borderBottom: 'none',
        paddingInline: '8px',
        zIndex: 9999,
        boxShadow: '0 -8px 24px rgba(0,0,0,0.3)',
        background: 'rgba(10, 15, 26, 0.9)',
        transition: 'transform 0.25s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s, visibility 0.25s',
        opacity: showNav ? 1 : 0,
        visibility: showNav ? 'visible' : 'hidden',
      }}
    >
      {navItems.map((item) => {
        const isActive = pathname === item.path || pathname.startsWith(item.path + '/');
        return (
          <Link
            key={item.path}
            href={item.path}
            aria-current={isActive ? 'page' : undefined}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '3px',
              color: isActive ? 'var(--primary)' : 'var(--text-muted)',
              fontSize: '0.68rem',
              fontWeight: isActive ? 700 : 400,
              textDecoration: 'none',
              transition: 'var(--transition)',
              flex: 1,
              padding: '4px 2px',
              borderRadius: '12px',
              position: 'relative',
            }}
          >
            {isActive && (
              <span
                style={{
                  position: 'absolute',
                  top: '-1px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '20px',
                  height: '2px',
                  borderRadius: '1px',
                  background: 'var(--primary)',
                  boxShadow: '0 0 8px rgba(6,182,212,0.8)',
                }}
              />
            )}
            <span
              style={{
                fontSize: '1.2rem',
                transform: isActive ? 'scale(1.18)' : 'scale(1)',
                transition: 'var(--transition)',
                filter: isActive ? 'drop-shadow(0 0 4px rgba(6,182,212,0.5))' : 'none',
              }}
            >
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
