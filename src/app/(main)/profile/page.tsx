'use client';

import React, { useState } from 'react';
import { useAuth } from '../../../lib/auth';
import { api } from '../../../lib/api';
import AppHeader from '../../../components/layout/AppHeader';
import BottomNav from '../../../components/layout/BottomNav';

export default function ProfilePage() {
  const { user, updateUser, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [age, setAge] = useState(user?.gender || ''); // reuse fields
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);

    try {
      const response = await api.put<{ success: boolean; data: { user: any } }>('/users/profile', {
        name,
      });

      if (response?.success) {
        updateUser(response.data.user);
        setMessage('Profile updated successfully! ✨');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to update profile details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '90px' }}>
      <div className="glow pulsing-glow" style={{ bottom: '10%', left: '10%' }}></div>

      <AppHeader />

      <main style={{ zIndex: 1 }}>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '4px' }}>My Account</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>
          Manage your personal details and coaching variables.
        </p>

        {/* Profile Card */}
        <div className="glass" style={{ padding: '20px', marginBottom: '24px' }}>
          {message && (
            <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', color: '#10b981', padding: '10px 12px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '16px' }}>
              {message}
            </div>
          )}

          {error && (
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#ef4444', padding: '10px 12px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '16px' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleUpdate}>
            <div className="form-group">
              <label className="form-label" htmlFor="name">Display Name</label>
              <input
                id="name"
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '20px' }}>
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                value={user?.email || ''}
                disabled
                style={{ color: 'var(--text-muted)', cursor: 'not-allowed' }}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Updating Details...' : 'Save Profile Details'}
            </button>
          </form>
        </div>

        {/* Blueprint Overview */}
        <div className="glass" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '14px' }}>My Active Blueprint</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Primary Goal</span>
              <span style={{ fontWeight: 600 }}>{user?.goal ? user.goal.replace('_', ' ') : 'Not Set'}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Experience Level</span>
              <span style={{ fontWeight: 600 }}>{user?.experienceLevel || 'Not Set'}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Equipment Focus</span>
              <span style={{ fontWeight: 600 }}>{user?.equipment || 'Not Set'}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Training Commitment</span>
              <span style={{ fontWeight: 600 }}>{user?.trainingDays ? `${user.trainingDays} days/week` : 'Not Set'}</span>
            </div>
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
