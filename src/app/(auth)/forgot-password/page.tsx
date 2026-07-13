'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { api } from '../../../lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!email) {
      setError('Please enter your email address.');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post<{ success: boolean; message: string }>('/auth/forgot-password', { email });
      setMessage(response.message || 'If an account exists with that email, a password reset link has been sent.');
    } catch (err: any) {
      setError(err?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container animate-fade-in" style={{ justifyContent: 'center' }}>
      <div className="glow pulsing-glow" style={{ top: '10%', right: '10%' }}></div>

      <header style={{ marginBottom: '40px', textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.8rem', marginBottom: '8px' }}>
          Reset your password 🔒
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          We will send you a link to reset your password.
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

        {message ? (
          <div style={{ textAlign: 'center' }}>
            <div style={{
              background: 'rgba(6, 182, 212, 0.1)',
              border: '1px solid rgba(6, 182, 212, 0.2)',
              color: '#06b6d4',
              padding: '16px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.9rem',
              marginBottom: '24px',
              lineHeight: '1.5'
            }}>
              {message}
            </div>
            <Link href="/login" className="btn btn-primary" style={{ width: '100%', display: 'inline-block', textDecoration: 'none' }}>
              Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: '24px' }}>
              <label className="form-label" htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                className="form-input"
                placeholder="e.g. sarah@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginBottom: '16px' }} disabled={loading}>
              {loading ? 'Sending reset link...' : 'Send Reset Link'}
            </button>

            <div style={{ textAlign: 'center', fontSize: '0.85rem' }}>
              <Link href="/login" className="text-gradient-cyan" style={{ fontWeight: 600 }}>
                Cancel and return to login
              </Link>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
