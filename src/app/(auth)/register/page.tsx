'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../../lib/auth';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('USER');
  const [error, setError] = useState('');
  const { register, loading } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    console.log('Register form submitted', { name, email, password, role });
    e.preventDefault();
    setError('');

    if (!name || !email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    try {
      await register(name, email, password, role);
    } catch (err: any) {
      setError(err?.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="container animate-fade-in" style={{ justifyContent: 'center' }}>
      <div className="glow pulsing-glow" style={{ bottom: '10%', left: '10%', background: 'radial-gradient(circle, rgba(168,85,247,0.1) 0%, transparent 70%)' }}></div>

      <header style={{ marginBottom: '32px', textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.8rem', marginBottom: '8px' }}>
          Let’s start today 💪
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Your transformation starts with workout one.
        </p>
      </header>

      <main className="glass" style={{ padding: '24px 20px', zIndex: 1 }}>
        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            color: '#ef4444',
            padding: '12px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.85rem',
            marginBottom: '16px'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="name">First Name</label>
            <input
              id="name"
              type="text"
              className="form-input"
              placeholder="e.g. Sarah"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              className="form-input"
              placeholder="e.g. sarah@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <div className="password-input-wrapper">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="Min 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '24px' }}>
            <label className="form-label">I am joining as a:</label>
            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
              <button
                type="button"
                className="btn"
                style={{
                  flex: 1,
                  padding: '10px',
                  background: role === 'USER' ? 'rgba(6, 182, 212, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                  border: `1px solid ${role === 'USER' ? 'var(--primary)' : 'var(--border)'}`,
                  color: role === 'USER' ? 'var(--primary)' : 'var(--text-muted)'
                }}
                onClick={() => setRole('USER')}
              >
                Trainee
              </button>
              <button
                type="button"
                className="btn"
                style={{
                  flex: 1,
                  padding: '10px',
                  background: role === 'COACH' ? 'rgba(168, 85, 247, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                  border: `1px solid ${role === 'COACH' ? 'var(--accent)' : 'var(--border)'}`,
                  color: role === 'COACH' ? 'var(--accent)' : 'var(--text-muted)'
                }}
                onClick={() => setRole('COACH')}
              >
                Fitness Coach
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          <p>
            Already a member? <Link href="/login" className="text-gradient-cyan" style={{ fontWeight: 600 }}>Sign in here</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
