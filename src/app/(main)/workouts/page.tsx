'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import AppHeader from '@/components/layout/AppHeader';
import BottomNav from '@/components/layout/BottomNav';

interface WorkoutExercise {
  id: string;
  orderIndex: number;
  sets: number;
  targetReps: string;
  slot: string;
  exercise: {
    id: string;
    name: string;
    muscleGroup: string;
    equipment: string;
    difficulty: string;
    isCompound: boolean;
    demoUrl?: string;
  };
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
  workoutDays: WorkoutDay[];
}

const MUSCLE_COLORS: Record<string, string> = {
  GLUTES: '#a855f7',
  HAMSTRINGS: '#06b6d4',
  QUADS: '#f59e0b',
  BACK: '#10b981',
  CHEST: '#ef4444',
  SHOULDERS: '#f97316',
  TRICEPS: '#8b5cf6',
  BICEPS: '#ec4899',
  ABS: '#06b6d4',
  CALVES: '#84cc16',
  DEFAULT: '#9ca3af',
};

const getDifficultyBadge = (difficulty: string) => {
  const map: Record<string, { label: string; color: string }> = {
    BEGINNER: { label: 'Beginner', color: '#10b981' },
    INTERMEDIATE: { label: 'Intermediate', color: '#f59e0b' },
    ADVANCED: { label: 'Advanced', color: '#ef4444' },
  };
  return map[difficulty] || { label: difficulty, color: '#9ca3af' };
};

export default function WorkoutsPage() {
  const router = useRouter();
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedDay, setExpandedDay] = useState<string | null>(null);

  useEffect(() => {
    const fetchPlan = async () => {
      try {
        const res = await api.get<{ success: boolean; data: { activePlan: WorkoutPlan } }>('/workouts/active');
        if (res?.data?.activePlan) {
          setPlan(res.data.activePlan);
          // Auto-expand day 1
          if (res.data.activePlan.workoutDays?.length > 0) {
            setExpandedDay(res.data.activePlan.workoutDays[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to load workout plan:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPlan();
  }, []);

  const toggleDay = (dayId: string) => {
    setExpandedDay(prev => (prev === dayId ? null : dayId));
  };

  if (loading) {
    return (
      <div className="container" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ width: '40px', height: '40px', border: '4px solid rgba(255,255,255,0.05)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p style={{ marginTop: '16px', color: 'var(--text-muted)' }}>Loading your blueprint...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '90px' }}>
      <div className="glow pulsing-glow" style={{ top: '5%', right: '5%', background: 'radial-gradient(circle, rgba(168,85,247,0.12) 0%, transparent 70%)' }} />

      <AppHeader />

      <main style={{ zIndex: 1 }}>
        {/* Page Header */}
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '4px' }}>
            My <span className="text-gradient-cyan">Blueprint</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            All workout sessions in your active program
          </p>
        </div>

        {!plan ? (
          /* No Plan State */
          <div className="glass" style={{ padding: '40px 20px', textAlign: 'center' }}>
            <span style={{ fontSize: '3rem', display: 'block', marginBottom: '16px' }}>🏋️</span>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>No Active Program</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '24px', lineHeight: '1.6' }}>
              You don't have an active workout plan yet. Complete onboarding to generate your personalised blueprint.
            </p>
            <button
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={() => router.push('/onboarding')}
            >
              Generate My Program ⚡
            </button>
          </div>
        ) : (
          <>
            {/* Plan Summary Card */}
            <div
              className="glass"
              style={{
                padding: '20px',
                marginBottom: '24px',
                background: 'linear-gradient(135deg, rgba(6,182,212,0.08) 0%, rgba(139,92,246,0.06) 100%)',
                borderColor: 'rgba(6,182,212,0.2)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--primary)' }}>
                    Active Program
                  </span>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginTop: '4px', marginBottom: '2px' }}>
                    {plan.name}
                  </h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {plan.workoutDays.length} training days · 8-week blueprint
                  </p>
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    background: 'rgba(6,182,212,0.1)',
                    borderRadius: '12px',
                    padding: '8px 14px',
                    border: '1px solid rgba(6,182,212,0.2)',
                  }}
                >
                  <span style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--primary)' }}>
                    W{plan.currentWeek}
                  </span>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>of 8</span>
                </div>
              </div>

              {/* Week progress bar */}
              <div style={{ marginTop: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Program Progress</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>
                    {Math.round((plan.currentWeek / 8) * 100)}%
                  </span>
                </div>
                <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${(plan.currentWeek / 8) * 100}%`,
                      background: 'linear-gradient(90deg, var(--primary), #a855f7)',
                      borderRadius: '3px',
                      transition: 'width 0.6s ease',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Workout Days List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {plan.workoutDays.map((day, index) => {
                const isExpanded = expandedDay === day.id;
                const compoundCount = day.workoutExercises.filter(e => e.exercise.isCompound).length;
                const isolationCount = day.workoutExercises.filter(e => !e.exercise.isCompound).length;
                const muscleGroups = [...new Set(day.workoutExercises.map(e => e.exercise.muscleGroup))];

                return (
                  <div key={day.id} className="glass" style={{ overflow: 'hidden', borderColor: isExpanded ? 'rgba(6,182,212,0.25)' : 'var(--border)' }}>
                    {/* Day Header — always visible */}
                    <button
                      onClick={() => toggleDay(day.id)}
                      style={{
                        width: '100%',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '18px 20px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '16px',
                        textAlign: 'left',
                        color: 'var(--text)',
                      }}
                    >
                      {/* Day number bubble */}
                      <div
                        style={{
                          width: '42px',
                          height: '42px',
                          borderRadius: '12px',
                          background: isExpanded
                            ? 'linear-gradient(135deg, var(--primary) 0%, #0891b2 100%)'
                            : 'rgba(255,255,255,0.06)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          fontFamily: 'var(--font-display)',
                          fontWeight: 800,
                          fontSize: '1rem',
                          color: isExpanded ? '#04080f' : 'var(--text-muted)',
                          transition: 'var(--transition)',
                        }}
                      >
                        D{day.dayNumber}
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '3px', fontFamily: 'var(--font-display)' }}>
                          {day.name}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {day.focusArea} · {day.workoutExercises.length} exercises
                        </div>
                      </div>

                      {/* Stats + chevron */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.04)', padding: '3px 8px', borderRadius: '6px', border: '1px solid var(--border)' }}>
                          {compoundCount}💪 {isolationCount}🎯
                        </span>
                        <span
                          style={{
                            color: 'var(--text-muted)',
                            fontSize: '0.8rem',
                            transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'var(--transition)',
                            display: 'inline-block',
                          }}
                        >
                          ▾
                        </span>
                      </div>
                    </button>

                    {/* Muscle group chips */}
                    {isExpanded && (
                      <div style={{ paddingInline: '20px', paddingBottom: '12px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {muscleGroups.map(mg => (
                          <span
                            key={mg}
                            style={{
                              fontSize: '0.7rem',
                              fontWeight: 600,
                              padding: '3px 10px',
                              borderRadius: '20px',
                              background: `${MUSCLE_COLORS[mg] || MUSCLE_COLORS.DEFAULT}18`,
                              border: `1px solid ${MUSCLE_COLORS[mg] || MUSCLE_COLORS.DEFAULT}40`,
                              color: MUSCLE_COLORS[mg] || MUSCLE_COLORS.DEFAULT,
                              textTransform: 'uppercase',
                              letterSpacing: '0.04em',
                            }}
                          >
                            {mg}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Exercise list (expanded) */}
                    {isExpanded && (
                      <>
                        <div style={{ borderTop: '1px solid var(--border)', margin: '0 16px' }} />
                        <div style={{ padding: '12px 20px 4px' }}>
                          {day.workoutExercises.map((we, exIdx) => {
                            const diff = getDifficultyBadge(we.exercise.difficulty);
                            const muscleColor = MUSCLE_COLORS[we.exercise.muscleGroup] || MUSCLE_COLORS.DEFAULT;
                            return (
                              <div
                                key={we.id}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '12px',
                                  paddingBlock: '12px',
                                  borderBottom: exIdx < day.workoutExercises.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                                }}
                              >
                                {/* Order index */}
                                <span
                                  style={{
                                    width: '24px',
                                    height: '24px',
                                    borderRadius: '6px',
                                    background: `${muscleColor}20`,
                                    border: `1px solid ${muscleColor}40`,
                                    color: muscleColor,
                                    fontSize: '0.72rem',
                                    fontWeight: 700,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                  }}
                                >
                                  {exIdx + 1}
                                </span>

                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {we.exercise.name}
                                    {we.exercise.isCompound && (
                                      <span style={{ marginLeft: '6px', fontSize: '0.65rem', background: 'rgba(6,182,212,0.12)', color: 'var(--primary)', padding: '1px 6px', borderRadius: '4px', fontWeight: 700, verticalAlign: 'middle' }}>
                                        COMPOUND
                                      </span>
                                    )}
                                  </div>
                                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    {we.sets} sets · {we.targetReps} reps
                                  </div>
                                </div>

                                <span
                                  style={{
                                    fontSize: '0.65rem',
                                    fontWeight: 700,
                                    color: diff.color,
                                    background: `${diff.color}15`,
                                    border: `1px solid ${diff.color}30`,
                                    padding: '2px 8px',
                                    borderRadius: '6px',
                                    flexShrink: 0,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.04em',
                                  }}
                                >
                                  {diff.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Action row */}
                        <div style={{ padding: '12px 20px 16px', display: 'flex', gap: '10px' }}>
                          <Link
                            href={`/workout/${day.id}`}
                            className="btn btn-primary"
                            style={{ flex: 1, padding: '10px 16px', fontSize: '0.875rem' }}
                          >
                            Start Session ⚡
                          </Link>
                          <Link
                            href={`/workout/${day.id}`}
                            className="btn btn-secondary"
                            style={{ padding: '10px 14px', fontSize: '0.875rem' }}
                          >
                            👁 Preview
                          </Link>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
