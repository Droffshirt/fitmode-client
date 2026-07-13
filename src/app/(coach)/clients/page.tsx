'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '../../../lib/api';
import AppHeader from '../../../components/layout/AppHeader';
import BottomNav from '../../../components/layout/BottomNav';

interface Client {
  id: string;
  name: string;
  email: string;
  gender: string;
  goal: string;
  weight: number;
  height: number;
  complianceRate?: number;
  activePlan?: { name: string; currentWeek: number } | null;
}

interface CoachAnalytics {
  totalClients: number;
  overallCompliance: number;
  compliantClients: number;
  needsAttention: number;
}

export default function ClientsRosterPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [analytics, setAnalytics] = useState<CoachAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [newClientEmail, setNewClientEmail] = useState('');
  const [addMessage, setAddMessage] = useState('');
  const [addError, setAddError] = useState('');

  const fetchRoster = async () => {
    try {
      const rosterRes = await api.get<{ success: boolean; data: { clients: Client[] } }>('/coach/clients');
      const analyticsRes = await api.get<{ success: boolean; data: CoachAnalytics }>('/coach/analytics');

      if (rosterRes?.data?.clients) {
        setClients(rosterRes.data.clients);
      }
      if (analyticsRes?.data) {
        setAnalytics(analyticsRes.data);
      }
    } catch (err) {
      console.error('Failed to load coach roster:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoster();
  }, []);

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddMessage('');
    setAddError('');

    if (!newClientEmail) {
      setAddError('Please enter a trainee email.');
      return;
    }

    try {
      await api.post('/coach/clients', {
        clientEmail: newClientEmail
      });
      setAddMessage('Trainee added successfully to roster! 🏋️');
      setNewClientEmail('');
      fetchRoster();
    } catch (err: any) {
      setAddError(err?.message || 'Failed to add trainee to roster.');
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ width: '40px', height: '40px', border: '4px solid rgba(255,255,255,0.05)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <p style={{ marginTop: '16px', color: 'var(--text-muted)' }}>Assembling Coach Control Panel...</p>
      </div>
    );
  }

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '90px' }}>
      <div className="glow pulsing-glow" style={{ top: '10%', right: '10%', background: 'radial-gradient(circle, rgba(168,85,247,0.1) 0%, transparent 70%)' }}></div>

      <AppHeader />

      <main style={{ zIndex: 1 }}>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '4px' }}>Coach Dashboard</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>
          Monitor trainee compliance, review progressive overload history, and adjust blueprints.
        </p>

        {/* Coach Overview Analytics Widgets */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '28px' }}>
          <div className="glass" style={{ padding: '16px', borderLeft: '4px solid var(--accent)' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Roster Size</span>
            <span style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'var(--font-display)', display: 'block' }}>
              {analytics?.totalClients || 0}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Active trainees</span>
          </div>

          <div className="glass" style={{ padding: '16px', borderLeft: '4px solid var(--primary)' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Overall Compliance</span>
            <span style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'var(--font-display)', display: 'block' }}>
              {analytics?.overallCompliance || 100}%
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>
              {analytics?.compliantClients || 0} on target
            </span>
          </div>
        </div>

        {/* Invite/Add Client Section */}
        <div className="glass" style={{ padding: '18px', marginBottom: '28px' }}>
          <h3 style={{ fontSize: '1.05rem', marginBottom: '12px' }}>Link New Trainee</h3>
          
          {addMessage && (
            <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', color: '#10b981', padding: '10px 12px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '12px' }}>
              {addMessage}
            </div>
          )}

          {addError && (
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#ef4444', padding: '10px 12px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '12px' }}>
              {addError}
            </div>
          )}

          <form onSubmit={handleAddClient} style={{ display: 'flex', gap: '8px' }}>
            <input
              type="email"
              placeholder="trainee@gmail.com"
              className="form-input"
              style={{ flex: 1, padding: '10px 12px', fontSize: '0.9rem' }}
              value={newClientEmail}
              onChange={(e) => setNewClientEmail(e.target.value)}
            />
            <button type="submit" className="btn btn-accent" style={{ padding: '10px 16px', fontSize: '0.9rem' }}>
              Add +
            </button>
          </form>
        </div>

        {/* Client Roster List */}
        <div>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '14px', color: 'var(--text-muted)' }}>My Clients</h3>

          {clients.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No trainees connected. Link clients above to begin coaching.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {clients.map((client) => (
                <div key={client.id} className="glass glass-hover" style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <div>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{client.name}</h4>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{client.email}</span>
                    </div>

                    <Link href={`/clients/${client.id}`} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                      Monitor Roster
                    </Link>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '12px', fontSize: '0.85rem', borderTop: '1px solid var(--border)', paddingTop: '10px' }}>
                    <div>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'block' }}>BLUEPRINT</span>
                      <span style={{ fontWeight: 600 }}>
                        {client.activePlan ? `${client.activePlan.name} (Wk ${client.activePlan.currentWeek})` : 'No plan active'}
                      </span>
                    </div>

                    <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'block' }}>COMPLIANCE</span>
                      <span style={{ fontWeight: 700, color: (client.complianceRate || 100) >= 60 ? 'var(--primary)' : '#ef4444' }}>
                        {client.complianceRate || 100}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
