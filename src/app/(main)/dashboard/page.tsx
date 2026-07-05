'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../lib/auth';
import { api } from '../../../lib/api';
import AppHeader from '../../../components/layout/AppHeader';
import BottomNav from '../../../components/layout/BottomNav';

interface WorkoutPlan {
  id: string;
  name: string;
  currentWeek: number;
  workoutDays: {
    id: string;
    name: string;
    dayNumber: number;
    targetFocus: string;
    workoutExercises: any[];
  }[];
}

interface Analytics {
  streak: number;
  complianceRate: number;
  weight: { current: number; change: number };
  waist: { current: number; change: number };
}

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [activePlan, setActivePlan] = useState<WorkoutPlan | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const planRes = await api.get<{ success: boolean; data: { activePlan: WorkoutPlan } }>('/workouts/active');
        const analyticsRes = await api.get<{ success: boolean; data: Analytics }>('/progress/analytics');

        if (planRes?.data?.activePlan) {
          setActivePlan(planRes.data.activePlan);
        }
        if (analyticsRes?.data) {
          setAnalytics(analyticsRes.data);
        }
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="container" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ width: '40px', height: '40px', border: '4px solid rgba(255,255,255,0.05)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <p style={{ marginTop: '16px', color: 'var(--text-muted)' }}>Preparing dashboard...</p>
        <style jsx>{`
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  // Find next incomplete workout day or fallback to Day 1
  const todayDay = activePlan?.workoutDays?.[0] || null;

  // Progression overload descriptions based on week
  const getWeekTheme = (weekNum: number) => {
    if (weekNum <= 2) return { title: 'Technique Focus 🏋️', desc: '90% technique focus. Build flawless mind-muscle connection.' };
    if (weekNum <= 5) return { title: 'Progressive Overload ⚡', desc: '100% target volume. Push intensity and add weight/reps weekly.' };
    return { title: 'Peak Intensity 🔥', desc: '105% peak intensity. Increased set multipliers, reduced rest intervals.' };
  };

  const theme = getWeekTheme(activePlan?.currentWeek || 1);

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '90px' }}>
      <div className="glow pulsing-glow" style={{ top: '10%', left: '5%' }}></div>

      <AppHeader streak={analytics?.streak || 0} />

      <main style={{ zIndex: 1 }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          Welcome back, {user?.name || 'Trainee'}! 👋
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>
          Your body recomposition is in full motion.
        </p>

        {/* Weekly Overload Card */}
        <div className="glass" style={{ padding: '16px', background: 'linear-gradient(135deg, rgba(6,182,212,0.08) 0%, rgba(139,92,246,0.05) 100%)', borderColor: 'var(--border-hover)', marginBottom: '24px' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary)', letterSpacing: '0.05em' }}>
            Active Week: {activePlan?.currentWeek || 1} of 8
          </span>
          <h4 style={{ fontSize: '1.1rem', marginTop: '4px', marginBottom: '4px' }}>{theme.title}</h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>{theme.desc}</p>
        </div>

        {/* Main Workout Card */}
        {todayDay ? (
          <div className="glass glass-hover" style={{ padding: '24px 20px', marginBottom: '28px', borderLeft: '4px solid var(--primary)' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
              TODAY’S SESSION • DAY {todayDay.dayNumber}
            </span>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '8px' }}>
              {todayDay.name}
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '20px' }}>
              Focus Area: {todayDay.targetFocus} • {todayDay.workoutExercises?.length || 0} Exercises
            </p>

            <Link href={`/workout/${todayDay.id}`} className="btn btn-primary" style={{ width: '100%', gap: '10px' }}>
              Start Workout Session ⚡
            </Link>
          </div>
        ) : (
          <div className="glass" style={{ padding: '30px 20px', textAlign: 'center', marginBottom: '28px' }}>
            <span style={{ fontSize: '2rem' }}>🎉</span>
            <h3 style={{ fontSize: '1.2rem', marginTop: '12px', marginBottom: '8px' }}>Blueprint Complete!</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>
              You completed your entire 8-week program. Ask your coach for an audit or generate a fresh split!
            </p>
            <button className="btn btn-primary" onClick={() => router.push('/onboarding')}>
              Generate New Program
            </button>
          </div>
        )}

        {/* Progress Tracker Widget */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '28px' }}>
          <div className="glass" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Compliance Rate</span>
            <span style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
              {analytics?.complianceRate || 0}%
            </span>
            <div style={{ width: '100%', background: 'rgba(255,255,255,0.05)', height: '4px', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ width: `${analytics?.complianceRate || 0}%`, background: 'var(--primary)', height: '100%' }}></div>
            </div>
          </div>

          <div className="glass" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Weight Trend</span>
            <span style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
              {analytics?.weight?.current ? `${analytics.weight.current} kg` : '--'}
            </span>
            <span style={{ fontSize: '0.75rem', color: (analytics?.weight?.change || 0) <= 0 ? '#10b981' : '#ef4444' }}>
              {(analytics?.weight?.change || 0) <= 0 ? '↓ ' : '↑ '}
              {analytics?.weight?.change ? `${Math.abs(analytics.weight.change).toFixed(1)} kg overall` : 'Maintain'}
            </span>
          </div>
        </div>

        {/* Program Weekly Days Overview */}
        {activePlan && (
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '12px', color: 'var(--text-muted)' }}>
              8-Week Blueprint Days
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {activePlan.workoutDays.map((day) => (
                <div key={day.id} className="glass" style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>DAY {day.dayNumber}</span>
                    <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>{day.name}</span>
                  </div>
                  <Link href={`/workout/${day.id}`} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                    View Day
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
