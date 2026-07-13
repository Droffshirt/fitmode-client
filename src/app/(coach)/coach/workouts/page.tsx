'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import AppHeader from '@/components/layout/AppHeader';
import BottomNav from '@/components/layout/BottomNav';

interface WorkoutExercise {
  id: string;
  orderIndex: number;
  sets: number;
  targetReps: string;
  restSeconds: number;
  notes?: string;
  slot?: string;
  exercise: { id: string; name: string; muscleGroup: string; difficulty: string; equipment: string };
}

interface WorkoutDay {
  id: string;
  dayNumber: number;
  name: string;
  focusArea: string;
  workoutExercises: WorkoutExercise[];
}

interface WorkoutPlan {
  id: string;
  name: string;
  programType: string;
  currentWeek: number;
  isActive: boolean;
  createdAt: string;
  user: { id: string; name: string; email: string };
  workoutDays: WorkoutDay[];
}

const MUSCLE_COLORS: Record<string, string> = {
  GLUTES: '#a855f7', HAMSTRINGS: '#06b6d4', QUADS: '#f59e0b', BACK: '#10b981',
  CHEST: '#ef4444', SHOULDERS: '#f97316', TRICEPS: '#8b5cf6', BICEPS: '#ec4899',
  ABS: '#06b6d4', CALVES: '#84cc16', DEFAULT: '#9ca3af',
};

type EditingExercise = { id: string; sets: string; targetReps: string; restSeconds: string; notes: string };
type EditingDay = { id: string; name: string; focusArea: string };

export default function CoachWorkoutsPage() {
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedPlan, setExpandedPlan] = useState<string | null>(null);
  const [expandedDay, setExpandedDay] = useState<string | null>(null);
  const [editingDay, setEditingDay] = useState<EditingDay | null>(null);
  const [editingExercise, setEditingExercise] = useState<EditingExercise | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchPlans = useCallback(async () => {
    try {
      const res = await api.get<{ success: boolean; data: { plans: WorkoutPlan[] } }>('/coach/workouts');
      if (res?.data?.plans) {
        setPlans(res.data.plans);
        if (res.data.plans.length > 0) setExpandedPlan(res.data.plans[0].id);
      }
    } catch (err) {
      console.error('Failed to load workouts:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPlans(); }, [fetchPlans]);

  const flash = (msg: string, isError = false) => {
    if (isError) setError(msg); else setMessage(msg);
    setTimeout(() => { setMessage(''); setError(''); }, 4000);
  };

  // ── Save day edits ─────────────────────────────────────────────────────────
  const saveDay = async () => {
    if (!editingDay) return;
    setSaving(true);
    try {
      await api.patch(`/coach/workout-days/${editingDay.id}`, {
        name: editingDay.name,
        focusArea: editingDay.focusArea,
      });
      flash('Workout day updated! ✅');
      setEditingDay(null);
      fetchPlans();
    } catch (err: any) {
      flash(err?.message || 'Failed to update workout day.', true);
    } finally {
      setSaving(false);
    }
  };

  // ── Save exercise edits ────────────────────────────────────────────────────
  const saveExercise = async () => {
    if (!editingExercise) return;
    setSaving(true);
    try {
      await api.patch(`/coach/workout-exercises/${editingExercise.id}`, {
        sets: parseInt(editingExercise.sets) || undefined,
        targetReps: editingExercise.targetReps || undefined,
        restSeconds: parseInt(editingExercise.restSeconds) || undefined,
        notes: editingExercise.notes || undefined,
      });
      flash('Exercise prescription saved! 💪');
      setEditingExercise(null);
      fetchPlans();
    } catch (err: any) {
      flash(err?.message || 'Failed to update exercise.', true);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ width: '40px', height: '40px', border: '4px solid rgba(255,255,255,0.05)', borderTopColor: '#a855f7', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p style={{ marginTop: '16px', color: 'var(--text-muted)' }}>Loading client workouts...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '90px' }}>
      <div className="glow pulsing-glow" style={{ top: '5%', left: '10%', background: 'radial-gradient(circle, rgba(168,85,247,0.1) 0%, transparent 70%)' }} />

      <AppHeader />

      <main style={{ zIndex: 1 }}>
        {/* Header */}
        <div style={{ marginBottom: '20px' }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '4px' }}>
            Workout <span style={{ background: 'linear-gradient(135deg,#a855f7,#7c3aed)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Manager</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            {plans.length} client program{plans.length !== 1 ? 's' : ''} — edit sessions, add coaching notes & prescriptions
          </p>
        </div>

        {/* Flash messages */}
        {message && (
          <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: '#10b981', padding: '10px 14px', borderRadius: '10px', fontSize: '0.85rem', marginBottom: '16px' }}>
            {message}
          </div>
        )}
        {error && (
          <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', padding: '10px 14px', borderRadius: '10px', fontSize: '0.85rem', marginBottom: '16px' }}>
            {error}
          </div>
        )}

        {plans.length === 0 ? (
          <div className="glass" style={{ padding: '40px 20px', textAlign: 'center' }}>
            <span style={{ fontSize: '3rem', display: 'block', marginBottom: '12px' }}>📋</span>
            <h3 style={{ marginBottom: '8px' }}>No Client Workouts Yet</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Link clients and assign programs from the Clients tab to see their workout plans here.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {plans.map(plan => {
              const isPlanOpen = expandedPlan === plan.id;
              return (
                <div key={plan.id} className="glass" style={{ overflow: 'hidden', borderColor: isPlanOpen ? 'rgba(168,85,247,0.25)' : 'var(--border)' }}>
                  {/* Plan header */}
                  <button
                    onClick={() => setExpandedPlan(prev => prev === plan.id ? null : plan.id)}
                    style={{ width: '100%', background: 'transparent', border: 'none', cursor: 'pointer', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '14px', textAlign: 'left', color: 'var(--text)' }}
                  >
                    <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: isPlanOpen ? 'linear-gradient(135deg,#a855f7,#7c3aed)' : 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '1.2rem' }}>
                      {isPlanOpen ? '📖' : '📋'}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', fontFamily: 'var(--font-display)', marginBottom: '3px' }}>{plan.user.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {plan.name} · Week {plan.currentWeek}/8 · {plan.workoutDays.length} days
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      {plan.isActive && (
                        <span style={{ fontSize: '0.65rem', fontWeight: 700, padding: '2px 8px', borderRadius: '6px', background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)', color: '#10b981', textTransform: 'uppercase' }}>
                          Active
                        </span>
                      )}
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', transform: isPlanOpen ? 'rotate(180deg)' : 'rotate(0)', transition: 'var(--transition)', display: 'inline-block' }}>▾</span>
                    </div>
                  </button>

                  {/* Workout days */}
                  {isPlanOpen && (
                    <div style={{ borderTop: '1px solid var(--border)', padding: '12px 16px 16px' }}>
                      {plan.workoutDays.map(day => {
                        const isDayOpen = expandedDay === day.id;
                        const isEditingThisDay = editingDay?.id === day.id;

                        return (
                          <div key={day.id} style={{ marginBottom: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border)', overflow: 'hidden' }}>
                            {/* Day header */}
                            <div style={{ display: 'flex', alignItems: 'center', padding: '12px 14px', gap: '10px' }}>
                              <button
                                onClick={() => setExpandedDay(prev => prev === day.id ? null : day.id)}
                                style={{ flex: 1, background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '10px' }}
                              >
                                <span style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(168,85,247,0.12)', border: '1px solid rgba(168,85,247,0.25)', color: '#a855f7', fontSize: '0.75rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                  D{day.dayNumber}
                                </span>
                                <div>
                                  <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{day.name}</div>
                                  <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>{day.focusArea} · {day.workoutExercises.length} exercises</div>
                                </div>
                                <span style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: '0.75rem', transform: isDayOpen ? 'rotate(180deg)' : 'rotate(0)', transition: 'var(--transition)', display: 'inline-block' }}>▾</span>
                              </button>

                              <button
                                onClick={() => setEditingDay(isEditingThisDay ? null : { id: day.id, name: day.name, focusArea: day.focusArea })}
                                style={{ padding: '5px 10px', borderRadius: '7px', border: '1px solid var(--border)', background: isEditingThisDay ? 'rgba(168,85,247,0.12)' : 'rgba(255,255,255,0.03)', color: isEditingThisDay ? '#a855f7' : 'var(--text-muted)', cursor: 'pointer', fontSize: '0.75rem', flexShrink: 0, transition: 'var(--transition)' }}
                              >
                                ✏️ Edit Day
                              </button>
                            </div>

                            {/* Day edit form */}
                            {isEditingThisDay && editingDay && (
                              <div style={{ padding: '0 14px 14px', borderTop: '1px solid var(--border)', paddingTop: '12px' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                                  <div>
                                    <label className="form-label">Session Name</label>
                                    <input className="form-input" type="text" value={editingDay.name}
                                      onChange={e => setEditingDay(d => d ? { ...d, name: e.target.value } : d)}
                                      style={{ padding: '9px 12px', fontSize: '0.875rem' }} />
                                  </div>
                                  <div>
                                    <label className="form-label">Focus Area</label>
                                    <input className="form-input" type="text" value={editingDay.focusArea}
                                      onChange={e => setEditingDay(d => d ? { ...d, focusArea: e.target.value } : d)}
                                      style={{ padding: '9px 12px', fontSize: '0.875rem' }} />
                                  </div>
                                </div>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                  <button className="btn btn-accent" style={{ flex: 1, padding: '9px', fontSize: '0.85rem' }} onClick={saveDay} disabled={saving}>
                                    {saving ? 'Saving...' : 'Save Day Changes'}
                                  </button>
                                  <button className="btn btn-secondary" style={{ padding: '9px 14px', fontSize: '0.85rem' }} onClick={() => setEditingDay(null)}>
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            )}

                            {/* Exercise list */}
                            {isDayOpen && (
                              <div style={{ borderTop: '1px solid var(--border)' }}>
                                {day.workoutExercises.map((we, idx) => {
                                  const muscleColor = MUSCLE_COLORS[we.exercise.muscleGroup] || MUSCLE_COLORS.DEFAULT;
                                  const isEditingThis = editingExercise?.id === we.id;

                                  return (
                                    <div key={we.id} style={{ padding: '12px 14px', borderBottom: idx < day.workoutExercises.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                                        <span style={{ width: '22px', height: '22px', borderRadius: '6px', background: `${muscleColor}20`, border: `1px solid ${muscleColor}40`, color: muscleColor, fontSize: '0.65rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px' }}>
                                          {idx + 1}
                                        </span>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                          <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '2px' }}>{we.exercise.name}</div>
                                          <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginBottom: we.notes ? '4px' : '0' }}>
                                            {we.sets} sets · {we.targetReps} reps · {we.restSeconds}s rest
                                          </div>
                                          {we.notes && (
                                            <div style={{ fontSize: '0.75rem', color: '#a855f7', background: 'rgba(168,85,247,0.08)', border: '1px solid rgba(168,85,247,0.15)', borderRadius: '6px', padding: '4px 8px', marginTop: '4px', lineHeight: '1.4' }}>
                                              📝 {we.notes}
                                            </div>
                                          )}
                                        </div>
                                        <button
                                          onClick={() => setEditingExercise(isEditingThis ? null : {
                                            id: we.id,
                                            sets: String(we.sets),
                                            targetReps: we.targetReps,
                                            restSeconds: String(we.restSeconds),
                                            notes: we.notes || '',
                                          })}
                                          style={{ padding: '4px 9px', borderRadius: '6px', border: '1px solid var(--border)', background: isEditingThis ? 'rgba(168,85,247,0.12)' : 'rgba(255,255,255,0.03)', color: isEditingThis ? '#a855f7' : 'var(--text-muted)', cursor: 'pointer', fontSize: '0.72rem', flexShrink: 0, transition: 'var(--transition)' }}
                                        >
                                          ✏️ Edit
                                        </button>
                                      </div>

                                      {/* Exercise edit form */}
                                      {isEditingThis && editingExercise && (
                                        <div style={{ marginTop: '10px', padding: '12px', background: 'rgba(168,85,247,0.05)', borderRadius: '10px', border: '1px solid rgba(168,85,247,0.15)' }}>
                                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '10px' }}>
                                            <div>
                                              <label className="form-label" style={{ fontSize: '0.7rem' }}>Sets</label>
                                              <input className="form-input" type="number" min="1" max="20" value={editingExercise.sets}
                                                onChange={e => setEditingExercise(x => x ? { ...x, sets: e.target.value } : x)}
                                                style={{ padding: '8px 10px', fontSize: '0.85rem' }} />
                                            </div>
                                            <div>
                                              <label className="form-label" style={{ fontSize: '0.7rem' }}>Rep Range</label>
                                              <input className="form-input" type="text" placeholder="8-12" value={editingExercise.targetReps}
                                                onChange={e => setEditingExercise(x => x ? { ...x, targetReps: e.target.value } : x)}
                                                style={{ padding: '8px 10px', fontSize: '0.85rem' }} />
                                            </div>
                                            <div>
                                              <label className="form-label" style={{ fontSize: '0.7rem' }}>Rest (sec)</label>
                                              <input className="form-input" type="number" min="0" max="600" value={editingExercise.restSeconds}
                                                onChange={e => setEditingExercise(x => x ? { ...x, restSeconds: e.target.value } : x)}
                                                style={{ padding: '8px 10px', fontSize: '0.85rem' }} />
                                            </div>
                                          </div>
                                          <div style={{ marginBottom: '10px' }}>
                                            <label className="form-label" style={{ fontSize: '0.7rem' }}>Coaching Note for Client</label>
                                            <textarea className="form-input" rows={3} placeholder="Add a personalised coaching note visible to the client during their workout..."
                                              value={editingExercise.notes}
                                              onChange={e => setEditingExercise(x => x ? { ...x, notes: e.target.value } : x)}
                                              style={{ padding: '9px 12px', fontSize: '0.83rem', resize: 'vertical', fontFamily: 'var(--font-sans)' }} />
                                          </div>
                                          <div style={{ display: 'flex', gap: '8px' }}>
                                            <button className="btn btn-accent" style={{ flex: 1, padding: '8px', fontSize: '0.83rem' }} onClick={saveExercise} disabled={saving}>
                                              {saving ? 'Saving...' : '💾 Save Prescription'}
                                            </button>
                                            <button className="btn btn-secondary" style={{ padding: '8px 12px', fontSize: '0.83rem' }} onClick={() => setEditingExercise(null)}>
                                              Cancel
                                            </button>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
