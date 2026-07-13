'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import AppHeader from '@/components/layout/AppHeader';
import BottomNav from '@/components/layout/BottomNav';

interface Exercise {
  id: string;
  name: string;
  muscleGroup: string;
  secondaryMuscles: string;
  equipment: string;
  difficulty: string;
  movementPattern: string;
  isCompound: boolean;
  coachingCues: string;
  contraindications: string;
  demoUrl?: string;
}

const MUSCLE_GROUPS = ['CHEST', 'BACK', 'SHOULDERS', 'BICEPS', 'TRICEPS', 'QUADS', 'HAMSTRINGS', 'GLUTES', 'CALVES', 'ABS', 'OBLIQUES', 'FULL_BODY'];
const EQUIPMENT_TYPES = ['GYM', 'HOME', 'MINIMAL', 'BOTH'];
const DIFFICULTIES = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];
const MOVEMENT_PATTERNS = ['squat', 'hinge', 'push', 'pull', 'lunge', 'carry', 'isolation', 'rotation', 'core'];

const MUSCLE_COLORS: Record<string, string> = {
  GLUTES: '#a855f7', HAMSTRINGS: '#06b6d4', QUADS: '#f59e0b', BACK: '#10b981',
  CHEST: '#ef4444', SHOULDERS: '#f97316', TRICEPS: '#8b5cf6', BICEPS: '#ec4899',
  ABS: '#06b6d4', CALVES: '#84cc16', OBLIQUES: '#fb923c', FULL_BODY: '#6366f1', DEFAULT: '#9ca3af',
};

const EMPTY_FORM = {
  name: '',
  muscleGroup: 'GLUTES',
  secondaryMuscles: [] as string[],
  equipment: 'GYM',
  difficulty: 'BEGINNER',
  movementPattern: 'isolation',
  isCompound: false,
  coachingCues: [''],
  contraindications: [] as string[],
  demoUrl: '',
};

export default function CoachExercisesPage() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterMuscle, setFilterMuscle] = useState('ALL');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const fetchExercises = useCallback(async () => {
    try {
      const res = await api.get<{ success: boolean; data: { exercises: Exercise[] } }>('/coach/exercises');
      if (res?.data?.exercises) setExercises(res.data.exercises);
    } catch (err) {
      console.error('Failed to load exercises:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchExercises(); }, [fetchExercises]);

  const openCreate = () => {
    setForm({ ...EMPTY_FORM });
    setEditingId(null);
    setMessage('');
    setError('');
    setShowForm(true);
  };

  const openEdit = (ex: Exercise) => {
    const parseJson = (s: string) => { try { return JSON.parse(s) || []; } catch { return []; } };
    setForm({
      name: ex.name,
      muscleGroup: ex.muscleGroup,
      secondaryMuscles: parseJson(ex.secondaryMuscles),
      equipment: ex.equipment,
      difficulty: ex.difficulty,
      movementPattern: ex.movementPattern,
      isCompound: ex.isCompound,
      coachingCues: parseJson(ex.coachingCues).length > 0 ? parseJson(ex.coachingCues) : [''],
      contraindications: parseJson(ex.contraindications),
      demoUrl: ex.demoUrl || '',
    });
    setEditingId(ex.id);
    setMessage('');
    setError('');
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);

    const payload = {
      ...form,
      coachingCues: form.coachingCues.filter(c => c.trim()),
      secondaryMuscles: form.secondaryMuscles,
      contraindications: form.contraindications,
      demoUrl: form.demoUrl || undefined,
    };

    try {
      if (editingId) {
        await api.put(`/coach/exercises/${editingId}`, payload);
        setMessage('Exercise updated successfully! ✅');
      } else {
        await api.post('/coach/exercises', payload);
        setMessage('Exercise created successfully! 💪');
      }
      setShowForm(false);
      fetchExercises();
    } catch (err: any) {
      setError(err?.message || 'Failed to save exercise.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/coach/exercises/${id}`);
      setMessage('Exercise deleted.');
      fetchExercises();
    } catch (err: any) {
      setError(err?.message || 'Failed to delete exercise.');
    } finally {
      setDeleteConfirm(null);
    }
  };

  const handleExport = () => {
    try {
      const parseJson = (s: string) => { try { return JSON.parse(s) || []; } catch { return []; } };
      const dataToExport = exercises.map(ex => ({
        name: ex.name,
        muscleGroup: ex.muscleGroup,
        secondaryMuscles: parseJson(ex.secondaryMuscles),
        equipment: ex.equipment,
        difficulty: ex.difficulty,
        movementPattern: ex.movementPattern,
        isCompound: ex.isCompound,
        coachingCues: parseJson(ex.coachingCues),
        contraindications: parseJson(ex.contraindications),
        demoUrl: ex.demoUrl || '',
      }));

      const jsonStr = JSON.stringify(dataToExport, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `fitmode-exercises-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setMessage('Exercises exported successfully! 📥');
    } catch (err: any) {
      setError('Export failed: ' + (err?.message || err));
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setMessage('');
    setError('');
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (!Array.isArray(json)) {
          throw new Error('Import file must contain an array of exercises.');
        }

        const res = await api.post<{ success: boolean; message: string; data: { count: number } }>('/coach/exercises/import', {
          exercises: json
        });

        if (res?.success) {
          setMessage(`Successfully imported ${res.data.count} exercises! ⚡`);
          fetchExercises();
        } else {
          setError(res?.message || 'Import failed.');
        }
      } catch (err: any) {
        setError('Import failed: ' + (err?.message || err));
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };


  const updateCue = (i: number, val: string) => {
    const cues = [...form.coachingCues];
    cues[i] = val;
    setForm(f => ({ ...f, coachingCues: cues }));
  };

  const addCue = () => setForm(f => ({ ...f, coachingCues: [...f.coachingCues, ''] }));
  const removeCue = (i: number) => setForm(f => ({ ...f, coachingCues: f.coachingCues.filter((_, idx) => idx !== i) }));

  const toggleSecondary = (mg: string) => {
    setForm(f => ({
      ...f,
      secondaryMuscles: f.secondaryMuscles.includes(mg)
        ? f.secondaryMuscles.filter(m => m !== mg)
        : [...f.secondaryMuscles, mg],
    }));
  };

  const filteredExercises = exercises.filter(ex => {
    const matchesMuscle = filterMuscle === 'ALL' || ex.muscleGroup === filterMuscle;
    const matchesSearch = !search || ex.name.toLowerCase().includes(search.toLowerCase());
    return matchesMuscle && matchesSearch;
  });

  if (loading) {
    return (
      <div className="container" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ width: '40px', height: '40px', border: '4px solid rgba(255,255,255,0.05)', borderTopColor: '#a855f7', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p style={{ marginTop: '16px', color: 'var(--text-muted)' }}>Loading exercise library...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '90px' }}>
      <div className="glow pulsing-glow" style={{ top: '8%', right: '5%', background: 'radial-gradient(circle, rgba(168,85,247,0.12) 0%, transparent 70%)' }} />

      <AppHeader />

      <main style={{ zIndex: 1 }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '4px' }}>
              Exercise <span style={{ background: 'linear-gradient(135deg,#a855f7,#7c3aed)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Manager</span>
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{exercises.length} exercises in library</p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              className="btn btn-secondary"
              style={{ padding: '8px 12px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '4px' }}
              onClick={handleExport}
            >
              📥 Export
            </button>
            <label
              className="btn btn-secondary"
              style={{ padding: '8px 12px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}
            >
              📤 Import
              <input
                type="file"
                accept=".json"
                onChange={handleImportFile}
                style={{ display: 'none' }}
              />
            </label>
            <button
              className="btn btn-accent"
              style={{ padding: '8px 14px', fontSize: '0.78rem' }}
              onClick={openCreate}
            >
              + New
            </button>
          </div>
        </div>

        {/* Global messages */}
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

        {/* Create/Edit Form */}
        {showForm && (
          <div className="glass" style={{ padding: '20px', marginBottom: '24px', borderColor: 'rgba(168,85,247,0.25)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                {editingId ? '✏️ Edit Exercise' : '➕ Create New Exercise'}
              </h3>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.2rem' }}>✕</button>
            </div>

            <form onSubmit={handleSave}>
              {/* Name */}
              <div className="form-group">
                <label className="form-label">Exercise Name *</label>
                <input className="form-input" type="text" placeholder="e.g. Bulgarian Split Squat" required
                  value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>

              {/* Muscle Group + Equipment row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Primary Muscle *</label>
                  <select className="form-input" value={form.muscleGroup}
                    onChange={e => setForm(f => ({ ...f, muscleGroup: e.target.value }))}>
                    {MUSCLE_GROUPS.map(mg => <option key={mg} value={mg}>{mg}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Equipment *</label>
                  <select className="form-input" value={form.equipment}
                    onChange={e => setForm(f => ({ ...f, equipment: e.target.value }))}>
                    {EQUIPMENT_TYPES.map(eq => <option key={eq} value={eq}>{eq}</option>)}
                  </select>
                </div>
              </div>

              {/* Difficulty + Movement Pattern row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Difficulty *</label>
                  <select className="form-input" value={form.difficulty}
                    onChange={e => setForm(f => ({ ...f, difficulty: e.target.value }))}>
                    {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Movement Pattern *</label>
                  <select className="form-input" value={form.movementPattern}
                    onChange={e => setForm(f => ({ ...f, movementPattern: e.target.value }))}>
                    {MOVEMENT_PATTERNS.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>

              {/* Compound toggle */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                <input type="checkbox" id="isCompound" checked={form.isCompound}
                  onChange={e => setForm(f => ({ ...f, isCompound: e.target.checked }))}
                  style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: 'var(--primary)' }} />
                <label htmlFor="isCompound" style={{ fontSize: '0.9rem', cursor: 'pointer' }}>
                  Compound movement <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>(involves multiple joints)</span>
                </label>
              </div>

              {/* Secondary muscles */}
              <div style={{ marginBottom: '16px' }}>
                <label className="form-label" style={{ display: 'block', marginBottom: '8px' }}>Secondary Muscles</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {MUSCLE_GROUPS.filter(mg => mg !== form.muscleGroup).map(mg => {
                    const active = form.secondaryMuscles.includes(mg);
                    const color = MUSCLE_COLORS[mg] || '#9ca3af';
                    return (
                      <button key={mg} type="button" onClick={() => toggleSecondary(mg)}
                        style={{
                          padding: '4px 10px', borderRadius: '16px', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer',
                          border: `1px solid ${active ? color : 'var(--border)'}`,
                          background: active ? `${color}20` : 'rgba(255,255,255,0.03)',
                          color: active ? color : 'var(--text-muted)',
                          transition: 'var(--transition)',
                        }}>
                        {mg}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Coaching cues */}
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label className="form-label">Coaching Cues</label>
                  <button type="button" onClick={addCue}
                    style={{ fontSize: '0.75rem', color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
                    + Add Cue
                  </button>
                </div>
                {form.coachingCues.map((cue, i) => (
                  <div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                    <span style={{ width: '24px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>{i + 1}.</span>
                    <input className="form-input" type="text" placeholder={`Coaching cue ${i + 1}...`} value={cue}
                      onChange={e => updateCue(i, e.target.value)} style={{ flex: 1, padding: '10px 12px' }} />
                    {form.coachingCues.length > 1 && (
                      <button type="button" onClick={() => removeCue(i)}
                        style={{ background: 'rgba(239,68,68,0.1)', border: 'none', color: '#ef4444', borderRadius: '8px', padding: '0 10px', cursor: 'pointer', fontSize: '0.9rem' }}>✕</button>
                    )}
                  </div>
                ))}
              </div>

              {/* Demo URL */}
              <div className="form-group">
                <label className="form-label">Demo Image / Video URL (optional)</label>
                <input className="form-input" type="url" placeholder="https://..." value={form.demoUrl}
                  onChange={e => setForm(f => ({ ...f, demoUrl: e.target.value }))} />
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                <button type="submit" className="btn btn-accent" style={{ flex: 1 }} disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Update Exercise' : 'Create Exercise'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)} style={{ padding: '12px 20px' }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Search + Filter */}
        <div style={{ marginBottom: '12px', position: 'relative' }}>
          <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>🔍</span>
          <input className="form-input" type="text" placeholder="Search exercises..."
            value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '40px' }} />
        </div>

        <div style={{ overflowX: 'auto', whiteSpace: 'nowrap', paddingBottom: '4px', marginBottom: '16px' }}>
          <div style={{ display: 'inline-flex', gap: '6px' }}>
            {['ALL', ...MUSCLE_GROUPS].map(mg => {
              const isActive = filterMuscle === mg;
              const color = MUSCLE_COLORS[mg] || 'var(--primary)';
              return (
                <button key={mg} onClick={() => setFilterMuscle(mg)}
                  style={{
                    padding: '5px 12px', borderRadius: '16px', fontSize: '0.72rem', fontWeight: isActive ? 700 : 400, cursor: 'pointer',
                    border: `1px solid ${isActive ? color : 'var(--border)'}`,
                    background: isActive ? `${color}20` : 'rgba(255,255,255,0.03)',
                    color: isActive ? color : 'var(--text-muted)',
                    transition: 'var(--transition)', whiteSpace: 'nowrap',
                  }}>
                  {mg === 'ALL' ? 'All' : mg}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
          <span style={{ color: 'var(--primary)', fontWeight: 700 }}>{filteredExercises.length}</span> exercises
        </div>

        {/* Exercise list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filteredExercises.map(ex => {
            const muscleColor = MUSCLE_COLORS[ex.muscleGroup] || MUSCLE_COLORS.DEFAULT;
            const isDeleting = deleteConfirm === ex.id;
            return (
              <div key={ex.id} className="glass" style={{ padding: '16px', borderLeft: `3px solid ${muscleColor}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      {ex.name}
                      {ex.isCompound && (
                        <span style={{ fontSize: '0.6rem', background: 'rgba(6,182,212,0.12)', color: 'var(--primary)', padding: '1px 6px', borderRadius: '4px', fontWeight: 700 }}>
                          COMPOUND
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ color: muscleColor, fontWeight: 600 }}>{ex.muscleGroup}</span>
                      <span>·</span>
                      <span>{ex.equipment}</span>
                      <span>·</span>
                      <span>{ex.difficulty}</span>
                      <span>·</span>
                      <span>{ex.movementPattern}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                    {!isDeleting ? (
                      <>
                        <button onClick={() => openEdit(ex)}
                          style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'rgba(255,255,255,0.04)', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.8rem', transition: 'var(--transition)' }}>
                          ✏️ Edit
                        </button>
                        <button onClick={() => setDeleteConfirm(ex.id)}
                          style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.08)', color: '#ef4444', cursor: 'pointer', fontSize: '0.8rem' }}>
                          🗑
                        </button>
                      </>
                    ) : (
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: 600 }}>Confirm delete?</span>
                        <button onClick={() => handleDelete(ex.id)}
                          style={{ padding: '5px 10px', borderRadius: '6px', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700 }}>
                          Yes
                        </button>
                        <button onClick={() => setDeleteConfirm(null)}
                          style={{ padding: '5px 10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.75rem' }}>
                          No
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
