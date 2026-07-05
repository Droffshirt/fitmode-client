'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../lib/auth';
import { api } from '../../lib/api';
import ChatBubble from '../../components/onboarding/ChatBubble';
import PlanGenerating from '../../components/onboarding/PlanGenerating';

interface OnboardingResponse {
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  goal: 'FAT_LOSS' | 'MUSCLE_GAIN' | 'GLUTE_GROWTH' | 'TONING' | 'ATHLETICISM' | 'CONSISTENCY';
  experienceLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  equipment: 'GYM' | 'HOME' | 'MINIMAL' | 'BOTH';
  trainingDays: number;
  injuries: string[];
}

export default function OnboardingPage() {
  const { user, updateUser } = useAuth();
  const router = useRouter();
  
  const [currentStep, setCurrentStep] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [gender, setGender] = useState<'MALE' | 'FEMALE' | 'OTHER'>('FEMALE');
  const [goal, setGoal] = useState<string>('');
  const [equipment, setEquipment] = useState<string>('');
  const [experience, setExperience] = useState<string>('');
  const [days, setDays] = useState<number>(3);
  const [selectedInjuries, setSelectedInjuries] = useState<string[]>([]);
  const [history, setHistory] = useState<{ sender: 'coach' | 'user'; message: string }[]>([]);

  useEffect(() => {
    // Initial coach message
    setHistory([
      { sender: 'coach', message: 'Hey! 👋 I’m your transformation coach. Let’s design your perfect training blueprint.' },
      { sender: 'coach', message: 'What is your primary focus goal?' }
    ]);
  }, []);

  const handleGoalSelect = (selectedGoal: string, label: string) => {
    setGoal(selectedGoal);
    setHistory(prev => [
      ...prev,
      { sender: 'user', message: `I want to: ${label}` },
      { sender: 'coach', message: 'Got it. Where will you be doing your workouts?' }
    ]);
    setCurrentStep(1);
  };

  const handleEquipmentSelect = (selectedEquipment: string, label: string) => {
    setEquipment(selectedEquipment);
    setHistory(prev => [
      ...prev,
      { sender: 'user', message: `I train at: ${label}` },
      { sender: 'coach', message: 'Awesome. What is your current training experience level?' }
    ]);
    setCurrentStep(2);
  };

  const handleExperienceSelect = (selectedExperience: string, label: string) => {
    setExperience(selectedExperience);
    setHistory(prev => [
      ...prev,
      { sender: 'user', message: `I am a: ${label}` },
      { sender: 'coach', message: 'Consistency is key! How many days a week can you realistically commit to training?' }
    ]);
    setCurrentStep(3);
  };

  const handleDaysSelect = (selectedDays: number) => {
    setDays(selectedDays);
    setHistory(prev => [
      ...prev,
      { sender: 'user', message: `I can train: ${selectedDays} days/week` },
      { sender: 'coach', message: 'Safety first. Any injuries or joint limitations I should program around?' }
    ]);
    setCurrentStep(4);
  };

  const handleInjuriesComplete = async (injuriesList: string[]) => {
    const injuryLabel = injuriesList.length === 0 ? 'None' : injuriesList.join(', ');
    setHistory(prev => [
      ...prev,
      { sender: 'user', message: `Injuries: ${injuryLabel}` },
      { sender: 'coach', message: 'Perfect. Let’s lock in your gender to calculate targets.' }
    ]);
    setSelectedInjuries(injuriesList);
    setCurrentStep(5);
  };

  const handleGenderComplete = async (selectedGender: 'MALE' | 'FEMALE' | 'OTHER') => {
    setGender(selectedGender);
    setHistory(prev => [
      ...prev,
      { sender: 'user', message: `Gender: ${selectedGender}` }
    ]);
    
    // Trigger plan generation immediately
    setIsGenerating(true);

    try {
      const response = await api.post<{ success: boolean; data: { user: any; activeProgram: any } }>('/users/onboarding', {
        gender: selectedGender,
        age: 25,
        weight: 65,
        height: 165,
        goal,
        experienceLevel: experience,
        equipment,
        trainingDays: days,
        injuries: selectedInjuries,
      });

      if (response?.success) {
        updateUser(response.data.user);
        // Add artificial delay for amazing loading feedback
        setTimeout(() => {
          router.push('/dashboard');
        }, 10000);
      }
    } catch (error) {
      console.error('Failed to complete onboarding:', error);
      setIsGenerating(false);
    }
  };

  if (isGenerating) {
    return <PlanGenerating />;
  }

  return (
    <div className="container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div className="glow pulsing-glow" style={{ top: '5%', left: '5%' }}></div>

      {/* App Logo */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px', zIndex: 1 }}>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem', letterSpacing: '-0.02em' }}>
          FIT<span className="text-gradient-cyan">MODE</span>
        </span>
      </div>

      {/* Conversational Screen */}
      <div style={{ flex: 1, overflowY: 'auto', marginBottom: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', paddingBottom: '16px' }}>
        {history.map((chat, idx) => (
          <ChatBubble key={idx} sender={chat.sender} message={chat.message} delay={idx === history.length - 1 ? 150 : 0} />
        ))}
      </div>

      {/* Input Selection Options Panel */}
      <div className="glass animate-fade-in" style={{ padding: '20px 16px', zIndex: 1, background: 'rgba(255,255,255,0.02)' }}>
        {currentStep === 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
            <button className="btn btn-secondary" onClick={() => handleGoalSelect('FAT_LOSS', 'Lose weight + Abs')}>🔥 Lose Weight & Tone Abs</button>
            <button className="btn btn-secondary" onClick={() => handleGoalSelect('GLUTE_GROWTH', 'Grow Glutes & Tone')}>🍑 Glute Growth Specialization</button>
            <button className="btn btn-secondary" onClick={() => handleGoalSelect('TONING', 'Toning Arms & Back')}>💪 Tone Arms & Back</button>
            <button className="btn btn-secondary" onClick={() => handleGoalSelect('MUSCLE_GAIN', 'Build Lean Muscle')}>🏋️ Build Lean Muscle</button>
          </div>
        )}

        {currentStep === 1 && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
            <button className="btn btn-secondary" onClick={() => handleEquipmentSelect('GYM', 'Full Commercial Gym')}>🏢 Full Commercial Gym</button>
            <button className="btn btn-secondary" onClick={() => handleEquipmentSelect('HOME', 'No equipment (Home)')}>🏠 No Equipment (Bodyweight Home)</button>
            <button className="btn btn-secondary" onClick={() => handleEquipmentSelect('MINIMAL', 'Dumbbells / Resistance bands')}>🎒 Minimal (Dumbbells/Bands)</button>
          </div>
        )}

        {currentStep === 2 && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
            <button className="btn btn-secondary" onClick={() => handleExperienceSelect('BEGINNER', 'Beginner (New to lifting)')}>🌱 Beginner (New to Structured Lifting)</button>
            <button className="btn btn-secondary" onClick={() => handleExperienceSelect('INTERMEDIATE', 'Intermediate (1+ year)')}>⚡ Intermediate (1+ Year Training)</button>
            <button className="btn btn-secondary" onClick={() => handleExperienceSelect('ADVANCED', 'Advanced (3+ years)')}>🔥 Advanced (Form is flawless)</button>
          </div>
        )}

        {currentStep === 3 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
            {[2, 3, 4, 5, 6].map(num => (
              <button key={num} className="btn btn-secondary" style={{ flex: 1, padding: '14px 0' }} onClick={() => handleDaysSelect(num)}>
                {num}
              </button>
            ))}
          </div>
        )}

        {currentStep === 4 && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px', marginBottom: '16px' }}>
              <button
                className="btn btn-secondary"
                style={{
                  background: selectedInjuries.includes('ACUTE_LOWER_BACK_PAIN') ? 'rgba(239, 68, 68, 0.15)' : '',
                  borderColor: selectedInjuries.includes('ACUTE_LOWER_BACK_PAIN') ? '#ef4444' : ''
                }}
                onClick={() => {
                  setSelectedInjuries(prev =>
                    prev.includes('ACUTE_LOWER_BACK_PAIN')
                      ? prev.filter(i => i !== 'ACUTE_LOWER_BACK_PAIN')
                      : [...prev, 'ACUTE_LOWER_BACK_PAIN']
                  );
                }}
              >
                Lower Back Stiffness / Pain
              </button>
              <button
                className="btn btn-secondary"
                style={{
                  background: selectedInjuries.includes('SEVERE_KNEE_PAIN') ? 'rgba(239, 68, 68, 0.15)' : '',
                  borderColor: selectedInjuries.includes('SEVERE_KNEE_PAIN') ? '#ef4444' : ''
                }}
                onClick={() => {
                  setSelectedInjuries(prev =>
                    prev.includes('SEVERE_KNEE_PAIN')
                      ? prev.filter(i => i !== 'SEVERE_KNEE_PAIN')
                      : [...prev, 'SEVERE_KNEE_PAIN']
                  );
                }}
              >
                Knee Pain / Patellar Issues
              </button>
              <button
                className="btn btn-secondary"
                style={{
                  background: selectedInjuries.includes('SHOULDER_IMPINGEMENT') ? 'rgba(239, 68, 68, 0.15)' : '',
                  borderColor: selectedInjuries.includes('SHOULDER_IMPINGEMENT') ? '#ef4444' : ''
                }}
                onClick={() => {
                  setSelectedInjuries(prev =>
                    prev.includes('SHOULDER_IMPINGEMENT')
                      ? prev.filter(i => i !== 'SHOULDER_IMPINGEMENT')
                      : [...prev, 'SHOULDER_IMPINGEMENT']
                  );
                }}
              >
                Shoulder Pain / Impingement
              </button>
            </div>
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => handleInjuriesComplete(selectedInjuries)}>
              {selectedInjuries.length === 0 ? 'I have no injuries 🌟' : `Program around my ${selectedInjuries.length} injury constraints`}
            </button>
          </div>
        )}

        {currentStep === 5 && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <button className="btn btn-secondary" onClick={() => handleGenderComplete('FEMALE')}>🙋‍♀️ Female</button>
            <button className="btn btn-secondary" onClick={() => handleGenderComplete('MALE')}>🙋‍♂️ Male</button>
          </div>
        )}
      </div>
    </div>
  );
}
