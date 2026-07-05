'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { api } from '../../../../lib/api';
import AppHeader from '../../../../components/layout/AppHeader';

interface ProgressMetric {
  id: string;
  bodyWeight?: number;
  waistMeasurement?: number;
  recordedAt: string;
  notes?: string;
}

interface WorkoutHistoryLog {
  id: string;
  setNumber: number;
  weightUsed?: number;
  repsCompleted?: number;
  rir?: number;
  loggedAt: string;
  workoutExercise: {
    exercise: { name: string };
    workoutDay: { name: string };
  };
}

export default function ClientMonitoringPage() {
  const router = useRouter();
  const params = useParams();
  const clientId = params.id as string;

  const [metrics, setMetrics] = useState<ProgressMetric[]>([]);
  const [history, setHistory] = useState<WorkoutHistoryLog[]>([]);
  const [loading, setLoading] = useState(true);

  // New Custom Program Generation States
  const [goal, setGoal] = useState('FAT_LOSS');
  const [experience, setExperience] = useState('BEGINNER');
  const [equipment, setEquipment] = useState('GYM');
  const [days, setDays] = useState(3);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchClientDetails = async () => {
    try {
      const response = await api.get<{ success: boolean; data: { progressMetrics: ProgressMetric[]; workoutHistory: WorkoutHistoryLog[] } }>(`/coach/clients/${clientId}/progress`);
      if (response?.data) {
        setMetrics(response.data.progressMetrics);
        setHistory(response.data.workoutHistory);
      }
    } catch (err) {
      console.error('Failed to load client details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClientDetails();
  }, [clientId]);

  const handleGenerateProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');

    try {
      await api.post('/coach/assign-program', {
        clientId,
        goal,
        experienceLevel: experience,
        equipment,
        trainingDays: days,
        injuries: []
      });

      setMessage('New Custom Training Blueprint generated and assigned! ⚡');
    } catch (err: any) {
      setError(err?.message || 'Failed to assign custom blueprint.');
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ width: '40px', height: '40px', border: '4px solid rgba(255,255,255,0.05)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <p style={{ marginTop: '16px', color: 'var(--text-muted)' }}>Retrieving trainee portfolio...</p>
      </div>
    );
  }

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '30px' }}>
      <div className="glow pulsing-glow" style={{ top: '10%', left: '5%' }}></div>

      <AppHeader />

      <main style={{ zIndex: 1 }}>
        <button className="btn btn-secondary" style={{ marginBottom: '20px', padding: '6px 12px', fontSize: '0.8rem' }} onClick={() => router.push('/clients')}>
          ← Back to Client Roster
        </button>

        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '20px' }}>Client Monitoring</h2>

        {/* Generate Custom Program Design panel */}
        <div className="glass" style={{ padding: '20px', marginBottom: '28px', borderLeft: '4px solid var(--accent)' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '14px' }}>Design Custom Blueprint</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Generate a completely personalized 8-week progressive overload split on behalf of this client.
          </p>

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

          <form onSubmit={handleGenerateProgram}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Goal Focus</label>
                <select className="form-input" style={{ padding: '8px 10px', fontSize: '0.85rem' }} value={goal} onChange={(e) => setGoal(e.target.value)}>
                  <option value="FAT_LOSS">Fat Loss</option>
                  <option value="GLUTE_GROWTH">Glute Growth Focus</option>
                  <option value="TONING">Muscle Toning</option>
                  <option value="MUSCLE_GAIN">Muscle Gain</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Experience Tier</label>
                <select className="form-input" style={{ padding: '8px 10px', fontSize: '0.85rem' }} value={experience} onChange={(e) => setExperience(e.target.value)}>
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Equipment</label>
                <select className="form-input" style={{ padding: '8px 10px', fontSize: '0.85rem' }} value={equipment} onChange={(e) => setEquipment(e.target.value)}>
                  <option value="GYM">Gym</option>
                  <option value="HOME">Home</option>
                  <option value="MINIMAL">Minimal</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Weekly Days</label>
                <select className="form-input" style={{ padding: '8px 10px', fontSize: '0.85rem' }} value={days} onChange={(e) => setDays(parseInt(e.target.value))}>
                  {[2, 3, 4, 5, 6].map(d => (
                    <option key={d} value={d}>{d} Days</option>
                  ))}
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-accent" style={{ width: '100%' }}>
              Compile & Assign Blueprint 🚀
            </button>
          </form>
        </div>

        {/* Metrics Progression */}
        <div style={{ marginBottom: '28px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '14px', color: 'var(--text-muted)' }}>Progress Metrics Timeline</h3>

          {metrics.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No recorded weight/waist metrics yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {metrics.map(log => (
                <div key={log.id} className="glass" style={{ padding: '12px 14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                    <span>{new Date(log.recordedAt).toLocaleDateString()}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '16px', fontSize: '0.9rem' }}>
                    {log.bodyWeight && <span>Weight: <strong>{log.bodyWeight} kg</strong></span>}
                    {log.waistMeasurement && <span>Waist: <strong>{log.waistMeasurement} cm</strong></span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Workout Completion History Logs */}
        <div>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '14px', color: 'var(--text-muted)' }}>Workout Logs History</h3>

          {history.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No logged exercise sets yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {history.map(log => (
                <div key={log.id} className="glass" style={{ padding: '12px 14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                    <span>{log.workoutExercise.workoutDay.name}</span>
                    <span>{new Date(log.loggedAt).toLocaleDateString()}</span>
                  </div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                    {log.workoutExercise.exercise.name}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Set {log.setNumber} • {log.weightUsed} kg • {log.repsCompleted} reps Completed • RIR {log.rir}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
