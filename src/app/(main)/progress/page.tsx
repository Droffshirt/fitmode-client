'use client';

import React, { useState, useEffect } from 'react';
import { api } from '../../../lib/api';
import AppHeader from '../../../components/layout/AppHeader';
import BottomNav from '../../../components/layout/BottomNav';

interface ProgressLog {
  id: string;
  bodyWeight?: number;
  waistMeasurement?: number;
  hipMeasurement?: number;
  recordedAt: string;
  notes?: string;
}

export default function ProgressPage() {
  const [weight, setWeight] = useState('');
  const [waist, setWaist] = useState('');
  const [hips, setHips] = useState('');
  const [notes, setNotes] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [logs, setLogs] = useState<ProgressLog[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      const response = await api.get<{ success: boolean; data: { logs: ProgressLog[] } }>('/progress');
      if (response?.data?.logs) {
        setLogs(response.data.logs);
      }
    } catch (err) {
      console.error('Failed to fetch progress logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!weight && !waist && !hips) {
      setError('Please provide at least one metric to log.');
      return;
    }

    try {
      await api.post('/progress', {
        bodyWeight: weight ? parseFloat(weight) : undefined,
        waistMeasurement: waist ? parseFloat(waist) : undefined,
        hipMeasurement: hips ? parseFloat(hips) : undefined,
        notes: notes || undefined,
      });

      setMessage('Metrics recorded successfully! Keep going! 📈');
      setWeight('');
      setWaist('');
      setHips('');
      setNotes('');
      fetchLogs();
    } catch (err: any) {
      setError(err?.message || 'Failed to record metrics.');
    }
  };

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '90px' }}>
      <div className="glow pulsing-glow" style={{ top: '15%', right: '5%' }}></div>

      <AppHeader />

      <main style={{ zIndex: 1 }}>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '4px' }}>Progress Blueprint</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>
          Record your metrics weekly to track your recomposition.
        </p>

        {/* Input Metrics Form */}
        <div className="glass" style={{ padding: '20px', marginBottom: '28px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Log Today’s Metrics</h3>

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

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="weight">Body Weight (kg)</label>
                <input
                  id="weight"
                  type="number"
                  step="0.1"
                  className="form-input"
                  placeholder="e.g. 64.5"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="waist">Waist Circumference (cm)</label>
                <input
                  id="waist"
                  type="number"
                  step="0.1"
                  className="form-input"
                  placeholder="e.g. 68.0"
                  value={waist}
                  onChange={(e) => setWaist(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="hips">Hip Measurement (cm) [Optional]</label>
              <input
                id="hips"
                type="number"
                step="0.1"
                className="form-input"
                placeholder="e.g. 96.5"
                value={hips}
                onChange={(e) => setHips(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '20px' }}>
              <label className="form-label" htmlFor="notes">Notes / Energy / Mindset</label>
              <input
                id="notes"
                type="text"
                className="form-input"
                placeholder="e.g. Felt very energetic today, weights felt light!"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Record Log ⚡
            </button>
          </form>
        </div>

        {/* History Timeline */}
        <div>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', color: 'var(--text-muted)' }}>Metrics Log History</h3>

          {loading ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Loading history logs...</p>
          ) : logs.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No logged metrics yet. Make your first entry above!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {logs.map((log) => (
                <div key={log.id} className="glass" style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {new Date(log.recordedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '16px', fontSize: '0.9rem' }}>
                    {log.bodyWeight && (
                      <div>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'block' }}>WEIGHT</span>
                        <span style={{ fontWeight: 600 }}>{log.bodyWeight} kg</span>
                      </div>
                    )}
                    {log.waistMeasurement && (
                      <div>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'block' }}>WAIST</span>
                        <span style={{ fontWeight: 600 }}>{log.waistMeasurement} cm</span>
                      </div>
                    )}
                    {log.hipMeasurement && (
                      <div>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'block' }}>HIPS</span>
                        <span style={{ fontWeight: 600 }}>{log.hipMeasurement} cm</span>
                      </div>
                    )}
                  </div>

                  {log.notes && (
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px', borderTop: '1px solid rgba(255,255,255,0.02)', paddingTop: '6px' }}>
                      💭 {log.notes}
                    </p>
                  )}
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
