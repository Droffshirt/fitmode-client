'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { api } from '../../../../lib/api';
import AppHeader from '../../../../components/layout/AppHeader';

interface Exercise {
  id: string;
  name: string;
  muscleGroup: string;
  equipment: string;
  cueTips: string;
  difficulty: string;
  movementPattern: string;
  demoUrl?: string;
  coachingCues?: string;
}

interface WorkoutExercise {
  id: string;
  sets: number;
  targetReps: string;
  restSeconds: number;
  exercise: Exercise;
  dynamicSets: number;
  dynamicReps: string;
  dynamicRestSeconds: number;
  dynamicIntensityDesc: string;
  dynamicNotes: string;
  weightMultiplier: number;
  exerciseLogs: any[];
  slot?: string;
  alternativesList?: Exercise[];
}

interface WorkoutDay {
  id: string;
  name: string;
  targetFocus: string;
  workoutExercises: WorkoutExercise[];
  workoutPlan: {
    currentWeek: number;
  };
}

export default function WorkoutSessionPage() {
  const router = useRouter();
  const params = useParams();
  const dayId = params.id as string;

  const [day, setDay] = useState<WorkoutDay | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeExerciseIndex, setActiveExerciseIndex] = useState(0);
  
  // Timer States
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [timerMax, setTimerMax] = useState(120);

  // Global Workout Timer
  const [workoutElapsedSeconds, setWorkoutElapsedSeconds] = useState(0);

  // User Rest Preference & Popups
  const [globalRestPreference, setGlobalRestPreference] = useState(120);
  const [showRestOverPopup, setShowRestOverPopup] = useState(false);

  // Swap Drawer & Coach UX States
  const [swapOpen, setSwapOpen] = useState(false);
  const [coachMessage, setCoachMessage] = useState<string | null>(null);
  const [showCoach, setShowCoach] = useState(false);

  // Set Input Values: maps { exerciseId_setNum: { weight, reps, rir, done } }
  const [loggedSets, setLoggedSets] = useState<Record<string, { weight: number; reps: number; rir: number; done: boolean }>>({});

  const showCoachAlert = (msg: string) => {
    setCoachMessage(msg);
    setShowCoach(true);
    setTimeout(() => setShowCoach(false), 6000);
  };

  useEffect(() => {
    const fetchDay = async () => {
      try {
        const response = await api.get<{ success: boolean; data: { activePlan: any } }>('/workouts/active');
        if (response?.data?.activePlan) {
          const matchedDay = response.data.activePlan.workoutDays.find((d: any) => d.id === dayId);
          if (matchedDay) {
            setDay(matchedDay);
            
            // Seed logged sets state from existing logs
            const initialLogged: any = {};
            matchedDay.workoutExercises.forEach((we: any) => {
              we.exerciseLogs.forEach((log: any) => {
                initialLogged[`${we.id}_${log.setNumber}`] = {
                  weight: log.weightUsed || 0,
                  reps: log.repsCompleted || 0,
                  rir: log.rir ?? 2,
                  done: log.completed
                };
              });
            });
            setLoggedSets(initialLogged);
          }
        }
      } catch (err) {
        console.error('Failed to load workout day session:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDay();
  }, [dayId]);

  // Handle rest timer countdown
  useEffect(() => {
    let interval: any = null;
    if (timerActive && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && timerActive) {
      setTimerActive(false);
      setShowRestOverPopup(true);
      // Play brief high-frequency beep if supported
      if (typeof window !== 'undefined' && 'AudioContext' in window) {
        try {
          const ctx = new AudioContext();
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(800, ctx.currentTime);
          osc.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.15);
        } catch (_) {}
      }
    }
    return () => clearInterval(interval);
  }, [timerActive, timerSeconds]);

  // Handle global workout timer
  useEffect(() => {
    let interval: any = null;
    if (!loading && day) {
      interval = setInterval(() => {
        setWorkoutElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [loading, day]);

  if (loading) {
    return (
      <div className="container" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ width: '40px', height: '40px', border: '4px solid rgba(255,255,255,0.05)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <p style={{ marginTop: '16px', color: 'var(--text-muted)' }}>Assembling active workout arena...</p>
      </div>
    );
  }

  if (!day) {
    return (
      <div className="container" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <p>Workout session not found.</p>
        <button className="btn btn-primary" onClick={() => router.push('/dashboard')}>Back to Dashboard</button>
      </div>
    );
  }

  const activeWE = day.workoutExercises[activeExerciseIndex];
  const totalExercises = day.workoutExercises.length;

  const triggerTimer = (seconds: number) => {
    setTimerMax(seconds);
    setTimerSeconds(seconds);
    setTimerActive(true);
  };

  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleLogSet = async (weId: string, setNum: number, weight: number, reps: number, rir: number) => {
    const key = `${weId}_${setNum}`;
    const isCurrentlyDone = loggedSets[key]?.done || false;

    // Toggle Done
    const nextDoneState = !isCurrentlyDone;

    // Update frontend state
    setLoggedSets(prev => ({
      ...prev,
      [key]: { weight, reps, rir, done: nextDoneState }
    }));

    try {
      // Send log to server
      await api.post('/workouts/log', {
        workoutExerciseId: weId,
        setNumber: setNum,
        weightUsed: weight,
        repsCompleted: reps,
        rir: rir,
        completed: nextDoneState
      });

      // Trigger Rest Timer if they marked the set done
      if (nextDoneState) {
        triggerTimer(globalRestPreference);
      }
    } catch (err) {
      console.error('Failed to log exercise set:', err);
    }
  };

  const handleSwap = async (workoutExerciseId: string, newExerciseId: string) => {
    try {
      const response = await api.post<{ success: boolean; data: { updatedExercise: Exercise } }>('/workouts/swap-exercise', {
        workoutExerciseId,
        newExerciseId
      });

      if (response?.success) {
        const updatedEx = response.data.updatedExercise;
        
        // Show feedback message based on movement pattern similarity
        const activePattern = activeWE.exercise.movementPattern;
        const newPattern = updatedEx.movementPattern;
        
        let coachFeedback = `Swapped to ${updatedEx.name}. `;
        if (activePattern === newPattern) {
          coachFeedback += `Excellent swap! Both use the '${activePattern}' movement pattern, keeping your muscle stimulus highly compatible. 💪`;
        } else {
          coachFeedback += `Swapped exercises. Make sure to maintain strict form!`;
        }
        
        showCoachAlert(coachFeedback);
        setSwapOpen(false);

        // Update day state locally to reflect the swapped exercise
        if (day) {
          const updatedWEs = day.workoutExercises.map(we => {
            if (we.id === workoutExerciseId) {
              return {
                ...we,
                exercise: updatedEx
              };
            }
            return we;
          });
          setDay({
            ...day,
            workoutExercises: updatedWEs
          });
        }
      }
    } catch (err) {
      console.error('Failed to swap exercise:', err);
    }
  };

  const handleRepeatLastWeek = async () => {
    try {
      const response = await api.post<{ success: boolean; data: { updatedCount: number } }>('/workouts/repeat-last-week', {
        workoutDayId: day.id
      });
      if (response?.success) {
        const count = response.data.updatedCount;
        showCoachAlert(`Restored ${count} exercises from last week! Keeping your progression line consistent. 📈`);
        setSwapOpen(false);
        
        // Refresh the whole day from the server to get updated exercise relationships
        const activeRes = await api.get<{ success: boolean; data: { activePlan: any } }>('/workouts/active');
        if (activeRes?.data?.activePlan) {
          const matchedDay = activeRes.data.activePlan.workoutDays.find((d: any) => d.id === day.id);
          if (matchedDay) {
            setDay(matchedDay);
          }
        }
      }
    } catch (err) {
      console.error('Failed to restore preferences:', err);
    }
  };

  const handleFinishWorkout = async () => {
    try {
      await api.post('/workouts/complete-day', {
        workoutDayId: day.id
      });
      router.push('/dashboard');
    } catch (err) {
      console.error('Failed to complete workout day:', err);
    }
  };

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '30px' }}>
      <div className="glow pulsing-glow" style={{ bottom: '15%', right: '5%', background: 'radial-gradient(circle, rgba(168,85,247,0.08) 0%, transparent 70%)' }}></div>

      <AppHeader />

      {/* Timer Bar */}
      {timerSeconds > 0 && (
        <div className="glass animate-fade-in" style={{
          position: 'fixed',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '90%',
          maxWidth: '400px',
          padding: '12px 18px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'rgba(9, 15, 29, 0.95)',
          borderColor: 'var(--primary)',
          zIndex: 1000,
          boxShadow: '0 0 25px rgba(6,182,212,0.3)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '1.25rem' }}>⏱️</span>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>REST INTERVAL ACTIVE</span>
              <span style={{ fontSize: '1rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--primary)' }}>
                {formatTime(timerSeconds)}
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <button
              className="btn btn-secondary"
              style={{ padding: '6px', fontSize: '0.75rem', borderRadius: '10px', minWidth: '32px' }}
              onClick={() => setTimerSeconds(prev => Math.max(0, prev - 30))}
            >
              -30
            </button>
            <button
              className="btn btn-secondary"
              style={{ padding: '6px', fontSize: '0.75rem', borderRadius: '10px', minWidth: '32px' }}
              onClick={() => setTimerSeconds(prev => prev + 30)}
            >
              +30
            </button>
            <button
              className="btn btn-secondary"
              style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '10px', marginLeft: '4px' }}
              onClick={() => setTimerSeconds(0)}
            >
              Skip
            </button>
          </div>
        </div>
      )}

      {/* Floating Coach UX Card */}
      {showCoach && coachMessage && (
        <div className="glass animate-fade-in" style={{
          position: 'fixed',
          bottom: '80px',
          right: '20px',
          maxWidth: '350px',
          padding: '16px',
          borderLeft: '4px solid var(--primary)',
          background: 'rgba(9, 15, 29, 0.98)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
          zIndex: 1001,
          display: 'flex',
          gap: '12px',
          alignItems: 'flex-start'
        }}>
          <span style={{ fontSize: '1.5rem' }}>🤖</span>
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', letterSpacing: '0.05em' }}>COACH FEEDBACK</span>
            <p style={{ fontSize: '0.85rem', color: 'var(--text)', marginTop: '4px', margin: 0, lineHeight: '1.4' }}>{coachMessage}</p>
          </div>
        </div>
      )}

      {/* Header Info */}
      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--primary)', fontWeight: 700 }}>
            {day.name} • Active Session
          </span>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800 }}>{day.targetFocus}</h2>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end' }}>
          <div className="glass" style={{ padding: '8px 12px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '1.2rem' }}>⏱️</span>
            <span style={{ fontSize: '1.1rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--primary)' }}>
              {formatTime(workoutElapsedSeconds)}
            </span>
          </div>
          
          <div className="glass" style={{ padding: '6px 10px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Rest:</span>
            <input 
              type="number" 
              value={globalRestPreference} 
              onChange={(e) => setGlobalRestPreference(Number(e.target.value) || 0)}
              style={{ width: '40px', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--primary)', borderRadius: '4px', textAlign: 'center', fontSize: '0.8rem', padding: '2px' }}
            />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>s</span>
          </div>
        </div>
      </div>

      {/* Exercise Pagination Cards */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '16px', overflowX: 'auto', paddingBottom: '4px' }}>
        {day.workoutExercises.map((we, idx) => (
          <button
            key={we.id}
            onClick={() => setActiveExerciseIndex(idx)}
            className="btn"
            style={{
              padding: '8px 14px',
              fontSize: '0.8rem',
              whiteSpace: 'nowrap',
              background: idx === activeExerciseIndex ? 'var(--primary)' : 'rgba(255, 255, 255, 0.03)',
              color: idx === activeExerciseIndex ? '#04080f' : 'var(--text-muted)',
              border: idx === activeExerciseIndex ? 'none' : '1px solid var(--border)'
            }}
          >
            {idx + 1}. {we.exercise.name}
          </button>
        ))}
      </div>

      {/* Exercise Focus Box */}
      {activeWE && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>EXERCISE {activeExerciseIndex + 1} OF {totalExercises}</span>
              <button 
                onClick={() => setSwapOpen(true)}
                className="btn btn-secondary"
                style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', fontSize: '0.75rem', border: '1px dashed var(--primary)' }}
              >
                ⇄ Swap Exercise
              </button>
            </div>
            
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginTop: '8px', marginBottom: '8px' }}>
              {activeWE.exercise.name}
            </h3>
            
            {/* Dynamic overload target indicator */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              padding: '10px 12px',
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
              marginBottom: '16px'
            }}>
              <span style={{ color: 'var(--primary)', fontWeight: 600 }}>💡 WEEKLY TARGET OVERLOAD:</span> {activeWE.dynamicIntensityDesc || 'Standard weight progression'} ({activeWE.dynamicReps || activeWE.targetReps} reps • {globalRestPreference}s rest)
            </div>

            {/* Technical Cues & Form Tips */}
            <details style={{ fontSize: '0.85rem', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <summary style={{ fontWeight: 600, color: 'var(--primary)', marginBottom: '6px' }}>Show Technical Cues & Form Tips</summary>
              <div style={{ lineHeight: '1.4', padding: '6px 0', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {activeWE.exercise.coachingCues ? (
                  (() => {
                    try {
                      const cues: string[] = JSON.parse(activeWE.exercise.coachingCues);
                      return cues.map((cue, i) => <p key={i} style={{ margin: 0 }}>👉 {cue}</p>);
                    } catch (e) {
                      return <p style={{ margin: 0 }}>{activeWE.exercise.cueTips || 'Maintain strict form and control.'}</p>;
                    }
                  })()
                ) : (
                  <p style={{ margin: 0 }}>{activeWE.exercise.cueTips || 'Maintain strict form and control.'}</p>
                )}
              </div>
            </details>
          </div>

          {/* Sets Logging Table */}
          <div className="glass" style={{ padding: '16px' }}>
            <h4 style={{ fontSize: '0.95rem', marginBottom: '14px', color: 'var(--text-muted)' }}>Perform and Log Sets</h4>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {Array.from({ length: activeWE.dynamicSets || activeWE.sets || 3 }).map((_, idx) => {
                const setNum = idx + 1;
                const key = `${activeWE.id}_${setNum}`;
                const logged = loggedSets[key] || { weight: 0, reps: 0, rir: 2, done: false };

                return (
                  <div
                    key={setNum}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      background: logged.done ? 'rgba(6, 182, 212, 0.05)' : 'rgba(255,255,255,0.01)',
                      border: `1px solid ${logged.done ? 'var(--primary)' : 'var(--border)'}`,
                      padding: '10px 12px',
                      borderRadius: 'var(--radius-sm)',
                      transition: 'var(--transition)'
                    }}
                  >
                    <div style={{ width: '50px', fontSize: '0.85rem', fontWeight: 600 }}>
                      Set {setNum}
                    </div>

                    {/* Weight Input */}
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <input
                        type="number"
                        placeholder="kg"
                        className="form-input"
                        style={{ padding: '6px', textAlign: 'center', fontSize: '0.85rem' }}
                        value={logged.weight || ''}
                        disabled={logged.done}
                        onChange={(e) => {
                          const w = parseFloat(e.target.value) || 0;
                          setLoggedSets(prev => ({
                            ...prev,
                            [key]: { ...logged, weight: w }
                          }));
                        }}
                      />
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>kg</span>
                    </div>

                    {/* Reps Input */}
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <input
                        type="number"
                        placeholder="reps"
                        className="form-input"
                        style={{ padding: '6px', textAlign: 'center', fontSize: '0.85rem' }}
                        value={logged.reps || ''}
                        disabled={logged.done}
                        onChange={(e) => {
                          const r = parseInt(e.target.value) || 0;
                          setLoggedSets(prev => ({
                            ...prev,
                            [key]: { ...logged, reps: r }
                          }));
                        }}
                      />
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>reps</span>
                    </div>

                    {/* RIR Selection */}
                    <div style={{ flex: 1 }}>
                      <select
                        className="form-input"
                        style={{ padding: '6px', fontSize: '0.85rem', color: logged.done ? 'var(--text-muted)' : 'var(--text)' }}
                        value={logged.rir}
                        disabled={logged.done}
                        onChange={(e) => {
                          const r = parseInt(e.target.value);
                          setLoggedSets(prev => ({
                            ...prev,
                            [key]: { ...logged, rir: r }
                          }));
                        }}
                      >
                        {[0, 1, 2, 3, 4, 5].map(rVal => (
                          <option key={rVal} value={rVal}>RIR {rVal}</option>
                        ))}
                      </select>
                    </div>

                    {/* Log Toggle Button */}
                    <button
                      className="btn"
                      style={{
                        padding: '8px 12px',
                        background: logged.done ? 'var(--primary)' : 'rgba(255,255,255,0.03)',
                        color: logged.done ? '#04080f' : 'var(--text)',
                        border: logged.done ? 'none' : '1px solid var(--border)',
                        fontSize: '0.8rem',
                        fontWeight: 700
                      }}
                      onClick={() => handleLogSet(activeWE.id, setNum, logged.weight, logged.reps, logged.rir)}
                    >
                      {logged.done ? '✓' : 'Log'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Controls */}
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginTop: 'auto' }}>
            <button
              className="btn btn-secondary"
              style={{ flex: 1 }}
              disabled={activeExerciseIndex === 0}
              onClick={() => setActiveExerciseIndex(prev => prev - 1)}
            >
              Previous Exercise
            </button>

            {activeExerciseIndex < totalExercises - 1 ? (
              <button
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => setActiveExerciseIndex(prev => prev + 1)}
              >
                Next Exercise →
              </button>
            ) : (
              <button
                className="btn btn-accent"
                style={{ flex: 1 }}
                onClick={handleFinishWorkout}
              >
                Finish Workout 🎉
              </button>
            )}
          </div>
        </div>
      )}

      {/* Exercise Swap Drawer/Modal */}
      {swapOpen && activeWE && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(5px)',
          zIndex: 999,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-end',
        }} onClick={() => setSwapOpen(false)}>
          <div className="glass animate-slide-up" style={{
            width: '100%',
            maxWidth: '500px',
            maxHeight: '85vh',
            backgroundColor: '#0a0f1d',
            borderTopLeftRadius: '24px',
            borderTopRightRadius: '24px',
            border: '1px solid var(--primary)',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            overflowY: 'auto',
            boxShadow: '0 -10px 40px rgba(6,182,212,0.15)'
          }} onClick={e => e.stopPropagation()}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600, letterSpacing: '0.05em' }}>SWAP EXERCISE</span>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Choose Alternative</h3>
              </div>
              <button 
                className="btn" 
                style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.03)', color: 'var(--text-muted)', border: 'none' }} 
                onClick={() => setSwapOpen(false)}
              >
                ✕
              </button>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0, lineHeight: '1.4' }}>
              Swapping <strong>{activeWE.exercise.name}</strong>. Choose a highly compatible slot alternative curated by the coach engine:
            </p>

            {/* Alternatives List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '6px' }}>
              {activeWE.alternativesList && activeWE.alternativesList.length > 0 ? (
                activeWE.alternativesList.map((alt) => (
                  <button
                    key={alt.id}
                    onClick={() => handleSwap(activeWE.id, alt.id)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      width: '100%',
                      padding: '14px 16px',
                      textAlign: 'left',
                      background: 'rgba(255, 255, 255, 0.02)',
                      border: '1px solid var(--border)',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--primary)';
                      e.currentTarget.style.background = 'rgba(6,182,212,0.02)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--border)';
                      e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)' }}>{alt.name}</span>
                      <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--primary)', fontWeight: 700, letterSpacing: '0.05em' }}>
                        {alt.movementPattern}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      <span>Equipment: {alt.equipment}</span>
                      <span>•</span>
                      <span>Level: {alt.difficulty}</span>
                    </div>
                  </button>
                ))
              ) : (
                <div style={{
                  padding: '24px',
                  border: '1px dashed var(--border)',
                  borderRadius: '12px',
                  textAlign: 'center',
                  color: 'var(--text-muted)',
                  fontSize: '0.85rem'
                }}>
                  No preloaded alternatives found for this slot.
                </div>
              )}
            </div>

            <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                className="btn btn-secondary"
                style={{ width: '100%', padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.85rem' }}
                onClick={() => handleRepeatLastWeek()}
              >
                🔄 Restore Preferences from Last Week
              </button>
              
              <button
                className="btn"
                style={{ width: '100%', padding: '12px', background: 'rgba(255, 255, 255, 0.05)', color: 'var(--text)', border: 'none' }}
                onClick={() => setSwapOpen(false)}
              >
                Keep Current Exercise
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Rest Over Popup Overlay */}
      {showRestOverPopup && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(4, 8, 15, 0.85)',
          backdropFilter: 'blur(8px)',
          zIndex: 9999,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <div className="glass animate-fade-in" style={{
            background: 'rgba(9, 15, 29, 0.95)',
            border: '2px solid var(--primary)',
            padding: '40px',
            borderRadius: '20px',
            textAlign: 'center',
            maxWidth: '300px',
            boxShadow: '0 0 40px rgba(6,182,212,0.4)'
          }}>
            <h2 style={{ fontSize: '2.5rem', margin: '0 0 10px 0' }}>🔥</h2>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '8px' }}>Rest Over!</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '0.9rem' }}>Time to hit the next set. Let's go!</p>
            
            <button 
              className="btn btn-primary" 
              style={{ width: '100%', padding: '14px', fontSize: '1rem' }}
              onClick={() => setShowRestOverPopup(false)}
            >
              Let's Go!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
