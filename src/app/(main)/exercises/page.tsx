'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../../../lib/api';
import AppHeader from '../../../components/layout/AppHeader';
import BottomNav from '../../../components/layout/BottomNav';

interface Exercise {
  id: string;
  name: string;
  muscleGroup: string;
  secondaryMuscles: string;
  equipment: string;
  difficulty: string;
  movementPattern: string;
  isCompound: boolean;
  contraindications: string;
  coachingCues: string;
  demoUrl?: string;
}

const MUSCLE_GROUPS = ['ALL', 'GLUTES', 'HAMSTRINGS', 'QUADS', 'BACK', 'CHEST', 'SHOULDERS', 'TRICEPS', 'BICEPS', 'ABS', 'CALVES'];
const EQUIPMENT_TYPES = ['ALL', 'GYM', 'HOME', 'MINIMAL', 'BOTH'];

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

const EQUIPMENT_ICONS: Record<string, string> = {
  GYM: '🏋️',
  HOME: '🏠',
  MINIMAL: '🪢',
  BOTH: '⚡',
};

const DIFFICULTY_CONFIG: Record<string, { color: string; label: string }> = {
  BEGINNER: { color: '#10b981', label: 'Beginner' },
  INTERMEDIATE: { color: '#f59e0b', label: 'Intermediate' },
  ADVANCED: { color: '#ef4444', label: 'Advanced' },
};

export default function ExercisesPage() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState('ALL');
  const [equipmentFilter, setEquipmentFilter] = useState('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const fetchExercises = async () => {
      try {
        const params = new URLSearchParams();
        const res = await api.get<{ success: boolean; data: { exercises: Exercise[] } }>('/exercises');
        if (res?.data?.exercises) {
          setExercises(res.data.exercises);
        }
      } catch (err) {
        console.error('Failed to load exercises:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchExercises();
  }, []);

  const filtered = useMemo(() => {
    return exercises.filter(ex => {
      const matchesMuscle = muscleFilter === 'ALL' || ex.muscleGroup === muscleFilter;
      const matchesEquipment = equipmentFilter === 'ALL' || ex.equipment === equipmentFilter;
      const matchesSearch = !search || ex.name.toLowerCase().includes(search.toLowerCase()) || ex.muscleGroup.toLowerCase().includes(search.toLowerCase());
      return matchesMuscle && matchesEquipment && matchesSearch;
    });
  }, [exercises, muscleFilter, equipmentFilter, search]);

  const toggleExpand = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  const parseJson = (str: string): string[] => {
    try { return JSON.parse(str) || []; } catch { return []; }
  };

  if (loading) {
    return (
      <div className="container" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ width: '40px', height: '40px', border: '4px solid rgba(255,255,255,0.05)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p style={{ marginTop: '16px', color: 'var(--text-muted)' }}>Loading exercise library...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '90px' }}>
      <div className="glow pulsing-glow" style={{ top: '5%', left: '5%', background: 'radial-gradient(circle, rgba(16,185,129,0.1) 0%, transparent 70%)' }} />

      <AppHeader />

      <main style={{ zIndex: 1 }}>
        {/* Page Header */}
        <div style={{ marginBottom: '20px' }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '4px' }}>
            Exercise <span className="text-gradient-cyan">Library</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            {exercises.length} exercises across all muscle groups
          </p>
        </div>

        {/* Search */}
        <div style={{ marginBottom: '16px', position: 'relative' }}>
          <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '1rem', pointerEvents: 'none' }}>🔍</span>
          <input
            type="text"
            className="form-input"
            placeholder="Search exercises..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: '40px' }}
          />
        </div>

        {/* Muscle Filter */}
        <div style={{ marginBottom: '12px', overflowX: 'auto', whiteSpace: 'nowrap', paddingBottom: '4px' }}>
          <div style={{ display: 'inline-flex', gap: '8px' }}>
            {MUSCLE_GROUPS.map(mg => {
              const isActive = muscleFilter === mg;
              const color = MUSCLE_COLORS[mg] || 'var(--primary)';
              return (
                <button
                  key={mg}
                  onClick={() => setMuscleFilter(mg)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '20px',
                    border: `1px solid ${isActive ? color : 'var(--border)'}`,
                    background: isActive ? `${color}20` : 'rgba(255,255,255,0.03)',
                    color: isActive ? color : 'var(--text-muted)',
                    fontSize: '0.75rem',
                    fontWeight: isActive ? 700 : 400,
                    cursor: 'pointer',
                    transition: 'var(--transition)',
                    whiteSpace: 'nowrap',
                    letterSpacing: '0.03em',
                  }}
                >
                  {mg === 'ALL' ? 'All Muscles' : mg}
                </button>
              );
            })}
          </div>
        </div>

        {/* Equipment Filter */}
        <div style={{ marginBottom: '20px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {EQUIPMENT_TYPES.map(eq => {
            const isActive = equipmentFilter === eq;
            return (
              <button
                key={eq}
                onClick={() => setEquipmentFilter(eq)}
                style={{
                  padding: '5px 12px',
                  borderRadius: '8px',
                  border: `1px solid ${isActive ? 'var(--primary)' : 'var(--border)'}`,
                  background: isActive ? 'rgba(6,182,212,0.12)' : 'rgba(255,255,255,0.03)',
                  color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                  fontSize: '0.75rem',
                  fontWeight: isActive ? 600 : 400,
                  cursor: 'pointer',
                  transition: 'var(--transition)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                {eq !== 'ALL' && EQUIPMENT_ICONS[eq]} {eq === 'ALL' ? 'All Equipment' : eq}
              </button>
            );
          })}
        </div>

        {/* Result count */}
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '14px', fontWeight: 500 }}>
          Showing <span style={{ color: 'var(--primary)', fontWeight: 700 }}>{filtered.length}</span> exercises
        </div>

        {/* Exercise Cards */}
        {filtered.length === 0 ? (
          <div className="glass" style={{ padding: '40px 20px', textAlign: 'center' }}>
            <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '12px' }}>🤷</span>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No exercises match your filters. Try adjusting your search.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {filtered.map(ex => {
              const isOpen = expandedId === ex.id;
              const muscleColor = MUSCLE_COLORS[ex.muscleGroup] || MUSCLE_COLORS.DEFAULT;
              const diff = DIFFICULTY_CONFIG[ex.difficulty] || { color: '#9ca3af', label: ex.difficulty };
              const cues = parseJson(ex.coachingCues);
              const secondaries = parseJson(ex.secondaryMuscles);

              return (
                <div
                  key={ex.id}
                  className="glass"
                  style={{
                    overflow: 'hidden',
                    borderColor: isOpen ? `${muscleColor}35` : 'var(--border)',
                    transition: 'border-color 0.3s ease',
                  }}
                >
                  {/* Card Header */}
                  <button
                    onClick={() => toggleExpand(ex.id)}
                    style={{
                      width: '100%',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '14px',
                      textAlign: 'left',
                      color: 'var(--text)',
                    }}
                  >
                    {/* Muscle color bar */}
                    <div
                      style={{
                        width: '4px',
                        height: '48px',
                        borderRadius: '2px',
                        background: `linear-gradient(180deg, ${muscleColor}, ${muscleColor}60)`,
                        flexShrink: 0,
                      }}
                    />

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        {ex.name}
                        {ex.isCompound && (
                          <span style={{ fontSize: '0.6rem', background: 'rgba(6,182,212,0.12)', color: 'var(--primary)', padding: '1px 6px', borderRadius: '4px', fontWeight: 700, textTransform: 'uppercase' }}>
                            Compound
                          </span>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.7rem', color: muscleColor, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          {ex.muscleGroup}
                        </span>
                        <span style={{ color: 'var(--border)', fontSize: '0.65rem' }}>•</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          {EQUIPMENT_ICONS[ex.equipment]} {ex.equipment}
                        </span>
                        <span style={{ color: 'var(--border)', fontSize: '0.65rem' }}>•</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                          {ex.movementPattern}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px', flexShrink: 0 }}>
                      <span
                        style={{
                          fontSize: '0.65rem',
                          fontWeight: 700,
                          color: diff.color,
                          background: `${diff.color}18`,
                          border: `1px solid ${diff.color}35`,
                          padding: '2px 8px',
                          borderRadius: '6px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em',
                        }}
                      >
                        {diff.label}
                      </span>
                      <span
                        style={{
                          color: 'var(--text-muted)',
                          fontSize: '0.75rem',
                          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.3s ease',
                          display: 'inline-block',
                        }}
                      >
                        ▾
                      </span>
                    </div>
                  </button>

                  {/* Expanded content */}
                  {isOpen && (
                    <>
                      <div style={{ borderTop: '1px solid var(--border)', margin: '0 16px' }} />
                      <div style={{ padding: '16px' }}>
                        {/* Secondary muscles */}
                        {secondaries.length > 0 && (
                          <div style={{ marginBottom: '14px' }}>
                            <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: '6px' }}>
                              Also targets
                            </span>
                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                              {secondaries.map(sm => (
                                <span
                                  key={sm}
                                  style={{
                                    fontSize: '0.7rem',
                                    padding: '2px 10px',
                                    borderRadius: '12px',
                                    background: `${MUSCLE_COLORS[sm] || '#9ca3af'}15`,
                                    border: `1px solid ${MUSCLE_COLORS[sm] || '#9ca3af'}30`,
                                    color: MUSCLE_COLORS[sm] || '#9ca3af',
                                    fontWeight: 600,
                                  }}
                                >
                                  {sm}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Coaching cues */}
                        {cues.length > 0 && (
                          <div>
                            <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: '8px' }}>
                              🎯 Coaching Cues
                            </span>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                              {cues.map((cue, i) => (
                                <div
                                  key={i}
                                  style={{
                                    display: 'flex',
                                    gap: '10px',
                                    alignItems: 'flex-start',
                                    fontSize: '0.83rem',
                                    color: 'var(--text)',
                                    lineHeight: '1.5',
                                  }}
                                >
                                  <span
                                    style={{
                                      width: '20px',
                                      height: '20px',
                                      borderRadius: '50%',
                                      background: `${muscleColor}20`,
                                      border: `1px solid ${muscleColor}40`,
                                      color: muscleColor,
                                      fontSize: '0.65rem',
                                      fontWeight: 800,
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      flexShrink: 0,
                                      marginTop: '1px',
                                    }}
                                  >
                                    {i + 1}
                                  </span>
                                  {cue}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </>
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
