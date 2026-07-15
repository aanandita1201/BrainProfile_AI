import React, { useState, useEffect, useRef } from 'react';
import { AudioTask } from './AudioTask';
import { ImageTask } from './ImageTask';
import { VideoTask } from './VideoTask';
import { computeFeatureScores, TaskResults } from './scoringUtils';
import { predict, PredictResponse } from './mlEngine';
import { TaskStat } from './types';

interface TaskProps {
  onComplete: (accuracy: number, avgTime: number, stdDev: number, correct: number, total: number) => void;
}

// ─── Per-task colour themes ────────────────────────────────────────────────────
const TASK_THEMES = {
  attention: { bg: '#FFF7ED', border: '#FB923C', accent: '#EA580C', light: '#FED7AA', text: '#7C2D12', badge: '#EA580C' },
  speed:     { bg: '#FFF1F2', border: '#F43F5E', accent: '#E11D48', light: '#FECDD3', text: '#881337', badge: '#E11D48' },
  memory:    { bg: '#F0FDF4', border: '#22C55E', accent: '#16A34A', light: '#BBF7D0', text: '#14532D', badge: '#16A34A' },
  flex:      { bg: '#FAF5FF', border: '#A855F7', accent: '#9333EA', light: '#E9D5FF', text: '#581C87', badge: '#9333EA' },
  logic:     { bg: '#EFF6FF', border: '#3B82F6', accent: '#2563EB', light: '#BFDBFE', text: '#1E3A8A', badge: '#2563EB' },
};

// ─── Feedback badge ───────────────────────────────────────────────────────────
const FeedbackTag: React.FC<{ time: number; accent: string }> = ({ time, accent }) => {
  const label = time < 450 ? '⚡ ELITE' : time < 700 ? '✓ GOOD' : '→ STEADY';
  return (
    <div style={{ position: 'absolute', top: 12, right: 12, fontSize: 13, fontWeight: 700, color: '#fff', background: accent, padding: '5px 12px', borderRadius: 20, letterSpacing: '0.04em', boxShadow: `0 2px 8px ${accent}55` }}>
      {time}ms · {label}
    </div>
  );
};

// ─── Task shell — coloured header band + white content area ───────────────────
const TaskShell: React.FC<{
  theme: typeof TASK_THEMES.attention;
  icon: string;
  title: string;
  subtitle: string;
  step: string;
  children: React.ReactNode;
}> = ({ theme, icon, title, subtitle, step, children }) => (
  <div style={{ width: '100%', borderRadius: 20, overflow: 'hidden', border: `2px solid ${theme.border}`, boxShadow: `0 4px 24px ${theme.border}22` }}>
    {/* Coloured header */}
    <div style={{ background: theme.bg, borderBottom: `2px solid ${theme.border}`, padding: '24px 32px', display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ width: 48, height: 48, borderRadius: 12, background: theme.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: `0 4px 12px ${theme.accent}44` }}>
        <i className={`fas ${icon}`} style={{ fontSize: 20, color: '#fff' }}></i>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: theme.text, letterSpacing: '-0.02em', lineHeight: 1.1 }}>{title}</div>
        <div style={{ fontSize: 15, color: theme.accent, marginTop: 4, fontWeight: 500 }}>{subtitle}</div>
      </div>
      <div style={{ fontSize: 13, fontWeight: 700, color: theme.accent, background: theme.light, padding: '4px 12px', borderRadius: 20 }}>{step}</div>
    </div>
    {/* White content area */}
    <div style={{ background: '#fff', padding: '32px' }}>
      {children}
    </div>
  </div>
);

// ─── TASK 1: ATTENTION ────────────────────────────────────────────────────────
export const AttentionTask: React.FC<TaskProps> = ({ onComplete }) => {
  const t = TASK_THEMES.attention;
  const [round, setRound] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [lastTime, setLastTime] = useState(0);
  const [results, setResults] = useState<{ correct: boolean; time: number }[]>([]);
  const [grid, setGrid] = useState<{ icon: string; isTarget: boolean }[]>([]);
  const icons = ['fa-star', 'fa-heart', 'fa-circle', 'fa-square', 'fa-bolt', 'fa-cloud', 'fa-moon', 'fa-sun'];

  const generateRound = () => {
    const baseIcon = icons[Math.floor(Math.random() * icons.length)];
    let targetIcon = icons[Math.floor(Math.random() * icons.length)];
    while (targetIcon === baseIcon) targetIcon = icons[Math.floor(Math.random() * icons.length)];
    const g = Array(16).fill(null).map(() => ({ icon: baseIcon, isTarget: false }));
    g[Math.floor(Math.random() * 16)] = { icon: targetIcon, isTarget: true };
    setGrid(g);
    setStartTime(Date.now());
  };

  useEffect(() => { generateRound(); }, [round]);

  const handlePick = (isTarget: boolean) => {
    const timeTaken = Date.now() - startTime;
    setLastTime(timeTaken);
    const newResults = [...results, { correct: isTarget, time: timeTaken }];
    setResults(newResults);
    if (round + 1 >= 5) {
      const acc = newResults.filter(r => r.correct).length / 5;
      const avg = newResults.reduce((s, r) => s + r.time, 0) / 5;
      const std = Math.sqrt(newResults.reduce((s, r) => s + Math.pow(r.time - avg, 2), 0) / 5);
      onComplete(acc, avg, std, newResults.filter(r => r.correct).length, 5);
    } else setRound(round + 1);
  };

  return (
    <div style={{ position: 'relative' }}>
      {lastTime > 0 && <FeedbackTag time={lastTime} accent={t.accent} />}
      <TaskShell theme={t} icon="fa-eye" title="Attention" subtitle="Find the odd one out as fast as you can" step={`Round ${round + 1} / 5`}>
        <p style={{ textAlign: 'center', fontSize: 15, color: '#64748B', marginBottom: 24, fontWeight: 500 }}>
          One icon is different — tap it!
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, background: t.bg, padding: 16, borderRadius: 16, border: `2px solid ${t.border}` }}>
          {grid.map((item, idx) => (
            <button key={idx} onClick={() => handlePick(item.isTarget)}
              style={{ height: 72, borderRadius: 12, border: `2px solid ${t.border}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.12s', fontSize: 24, color: t.accent, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}
              onMouseEnter={e => { e.currentTarget.style.background = t.light; e.currentTarget.style.transform = 'scale(1.06)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.transform = 'scale(1)'; }}
            >
              <i className={`fas ${item.icon}`}></i>
            </button>
          ))}
        </div>
        {/* Progress dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24 }}>
          {[0,1,2,3,4].map(i => (
            <div key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: i < round ? t.accent : i === round ? t.border : '#E2E8F0', transition: 'all 0.2s' }}></div>
          ))}
        </div>
      </TaskShell>
    </div>
  );
};

// ─── TASK 2: SPEED ────────────────────────────────────────────────────────────
export const SpeedTask: React.FC<TaskProps> = ({ onComplete }) => {
  const t = TASK_THEMES.speed;
  const [hits, setHits] = useState(0);
  const [pos, setPos] = useState({ top: 50, left: 50 });
  const [startTime, setStartTime] = useState(Date.now());
  const [lastTime, setLastTime] = useState(0);
  const [times, setTimes] = useState<number[]>([]);

  const moveTarget = () => {
    const timeTaken = Date.now() - startTime;
    setLastTime(timeTaken);
    const newTimes = [...times, timeTaken];
    setTimes(newTimes);
    if (hits + 1 >= 10) {
      const avg = newTimes.reduce((s, v) => s + v, 0) / 10;
      const std = Math.sqrt(newTimes.reduce((s, v) => s + Math.pow(v - avg, 2), 0) / 10);
      onComplete(1.0, avg, std, 10, 10);
    } else {
      setHits(hits + 1);
      setPos({ top: Math.random() * 68 + 12, left: Math.random() * 68 + 12 });
      setStartTime(Date.now());
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      {lastTime > 0 && <FeedbackTag time={lastTime} accent={t.accent} />}
      <TaskShell theme={t} icon="fa-bolt" title="Speed" subtitle="Tap the target as fast as possible" step={`${hits} / 10 hits`}>
        <div style={{ position: 'relative', width: '100%', height: 340, background: t.bg, borderRadius: 16, border: `2px solid ${t.border}`, overflow: 'hidden' }}>
          <button onClick={moveTarget}
            style={{ position: 'absolute', width: 60, height: 60, background: t.accent, borderRadius: '50%', border: `3px solid #fff`, cursor: 'pointer', top: `${pos.top}%`, left: `${pos.left}%`, transform: 'translate(-50%,-50%)', boxShadow: `0 0 0 6px ${t.light}, 0 4px 20px ${t.accent}66`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 20, transition: 'top 0.05s, left 0.05s' }}>
            <i className="fas fa-bolt"></i>
          </button>
          {/* Progress bar */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 6, background: t.light }}>
            <div style={{ height: '100%', width: `${(hits / 10) * 100}%`, background: t.accent, transition: 'width 0.3s', borderRadius: '0 4px 4px 0' }}></div>
          </div>
        </div>
        <p style={{ textAlign: 'center', fontSize: 15, color: '#64748B', marginTop: 16, fontWeight: 500 }}>Click the glowing target before it moves!</p>
      </TaskShell>
    </div>
  );
};

// ─── TASK 3: MEMORY ───────────────────────────────────────────────────────────
export const MemoryTask: React.FC<TaskProps> = ({ onComplete }) => {
  const t = TASK_THEMES.memory;
  const [sequence, setSequence] = useState<number[]>([]);
  const [userInput, setUserInput] = useState<number[]>([]);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [isShowing, setIsShowing] = useState(false);
  const [round, setRound] = useState(0);
  const [results, setResults] = useState<{ correct: boolean; time: number }[]>([]);
  const [inputStart, setInputStart] = useState(0);
  const [phase, setPhase] = useState<'watch' | 'recall'>('watch');

  const startSequence = () => {
    const indices = [0,1,2,3,4,5,6,7,8].sort(() => Math.random() - 0.5).slice(0, 4);
    setSequence(indices);
    setUserInput([]);
    setIsShowing(true);
    setPhase('watch');
    let step = 0;
    const interval = setInterval(() => {
      if (step >= indices.length) {
        clearInterval(interval);
        setActiveIdx(null);
        setIsShowing(false);
        setPhase('recall');
        setInputStart(Date.now());
        return;
      }
      setActiveIdx(indices[step]);
      setTimeout(() => setActiveIdx(null), 400);
      step++;
    }, 800);
  };

  useEffect(() => { startSequence(); }, [round]);

  const handleInput = (idx: number) => {
    if (isShowing || userInput.includes(idx)) return;
    const newInput = [...userInput, idx];
    setUserInput(newInput);
    if (newInput.length === sequence.length) {
      const isCorrect = newInput.every((v, i) => v === sequence[i]);
      const newResults = [...results, { correct: isCorrect, time: Date.now() - inputStart }];
      setResults(newResults);
      if (round + 1 >= 3) {
        const acc = newResults.filter(r => r.correct).length / 3;
        const avg = newResults.reduce((s, r) => s + r.time, 0) / 3;
        onComplete(acc, avg, 0, newResults.filter(r => r.correct).length, 3);
      } else setTimeout(() => setRound(round + 1), 500);
    }
  };

  return (
    <TaskShell theme={t} icon="fa-brain" title="Memory" subtitle={phase === 'watch' ? 'Watch the squares light up in order' : 'Now tap them back in the same order'} step={`Round ${round + 1} / 3`}>
      {/* Phase label */}
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <span style={{ fontSize: 15, fontWeight: 700, color: phase === 'watch' ? t.accent : '#7C3AED', background: phase === 'watch' ? t.light : '#EDE9FE', padding: '6px 18px', borderRadius: 20 }}>
          {phase === 'watch' ? '👀 Watch carefully…' : `🧠 Recall: ${userInput.length} / ${sequence.length}`}
        </span>
      </div>
      {/* 3×3 grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, maxWidth: 320, margin: '0 auto', background: t.bg, padding: 16, borderRadius: 16, border: `2px solid ${t.border}` }}>
        {Array.from({ length: 9 }).map((_, i) => {
          const isActive = activeIdx === i;
          const isSelected = userInput.includes(i);
          const orderNum = userInput.indexOf(i) + 1;
          return (
            <button key={i} onClick={() => handleInput(i)}
              disabled={isShowing || userInput.includes(i)}
              style={{
                height: 80, borderRadius: 14,
                border: `2.5px solid ${isActive ? t.accent : isSelected ? '#16A34A' : t.border}`,
                background: isActive ? t.accent : isSelected ? '#DCFCE7' : '#fff',
                cursor: isShowing || isSelected ? 'default' : 'pointer',
                transition: 'all 0.15s',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 24, fontWeight: 800, color: isActive ? '#fff' : isSelected ? '#16A34A' : 'transparent',
                boxShadow: isActive ? `0 0 0 4px ${t.light}, 0 4px 16px ${t.accent}44` : '0 1px 4px rgba(0,0,0,0.06)',
                transform: isActive ? 'scale(1.08)' : 'scale(1)',
              }}>
              {isSelected && orderNum}
            </button>
          );
        })}
      </div>
      {/* Round dots */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
        {[0,1,2].map(i => (
          <div key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: i < round ? t.accent : i === round ? t.border : '#E2E8F0' }}></div>
        ))}
      </div>
    </TaskShell>
  );
};

// ─── TASK 4: FLEXIBILITY / INHIBITION ────────────────────────────────────────
export const InhibitionTask: React.FC<TaskProps> = ({ onComplete }) => {
  const t = TASK_THEMES.flex;
  const [round, setRound] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [lastTime, setLastTime] = useState(0);
  const [current, setCurrent] = useState({ text: 'RED', color: '#A855F7', name: 'PURPLE' });
  const [results, setResults] = useState<{ correct: boolean; time: number }[]>([]);

  const colors = [
    { n: 'RED',    c: '#EF4444', bg: '#FEF2F2', border: '#FCA5A5' },
    { n: 'BLUE',   c: '#3B82F6', bg: '#EFF6FF', border: '#93C5FD' },
    { n: 'GREEN',  c: '#22C55E', bg: '#F0FDF4', border: '#86EFAC' },
    { n: 'PURPLE', c: '#A855F7', bg: '#FAF5FF', border: '#D8B4FE' },
  ];

  useEffect(() => {
    const textIdx = Math.floor(Math.random() * 4);
    let colorIdx = Math.floor(Math.random() * 4);
    if (Math.random() < 0.8 && textIdx === colorIdx) colorIdx = (colorIdx + 1) % 4;
    setCurrent({ text: colors[textIdx].n, color: colors[colorIdx].c, name: colors[colorIdx].n });
    setStartTime(Date.now());
  }, [round]);

  const handleGuess = (n: string) => {
    const timeTaken = Date.now() - startTime;
    setLastTime(timeTaken);
    const newResults = [...results, { correct: n === current.name, time: timeTaken }];
    setResults(newResults);
    if (round + 1 >= 8) {
      const avg = newResults.reduce((s, r) => s + r.time, 0) / 8;
      onComplete(newResults.filter(r => r.correct).length / 8, avg, 0, newResults.filter(r => r.correct).length, 8);
    } else setRound(round + 1);
  };

  return (
    <div style={{ position: 'relative' }}>
      {lastTime > 0 && <FeedbackTag time={lastTime} accent={t.accent} />}
      <TaskShell theme={t} icon="fa-random" title="Flexibility" subtitle="Tap the COLOR of the word — ignore what it says" step={`Round ${round + 1} / 8`}>
        {/* Big coloured word */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ display: 'inline-block', background: '#F8FAFC', border: `3px solid ${t.border}`, borderRadius: 20, padding: '24px 48px' }}>
            <span style={{ fontSize: 72, fontWeight: 900, color: current.color, letterSpacing: '-0.04em', fontStyle: 'italic', lineHeight: 1 }}>{current.text}</span>
          </div>
          <p style={{ marginTop: 16, fontSize: 16, color: '#64748B', fontWeight: 600 }}>What COLOR is this text printed in?</p>
        </div>
        {/* 2×2 colour buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14, maxWidth: 380, margin: '0 auto' }}>
          {colors.map(c => (
            <button key={c.n} onClick={() => handleGuess(c.n)}
              style={{ padding: '20px', background: c.bg, border: `2.5px solid ${c.border}`, borderRadius: 14, fontWeight: 800, fontSize: 18, color: c.c, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.12s', letterSpacing: '0.02em' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.04)'; e.currentTarget.style.boxShadow = `0 4px 16px ${c.c}33`; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = 'none'; }}
            >
              {c.n}
            </button>
          ))}
        </div>
        {/* Progress */}
        <div style={{ marginTop: 24, height: 6, background: '#E2E8F0', borderRadius: 4, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${(round / 8) * 100}%`, background: t.accent, transition: 'width 0.3s', borderRadius: 4 }}></div>
        </div>
      </TaskShell>
    </div>
  );
};

// ─── TASK 5: REASONING ───────────────────────────────────────────────────────
export const ReasoningTask: React.FC<TaskProps> = ({ onComplete }) => {
  const t = TASK_THEMES.logic;
  const [round, setRound] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [results, setResults] = useState<{ correct: boolean; time: number }[]>([]);

  const patterns = [
    { s: [2, 4, 8, 16],        o: [20, 32, 24, 64],    c: 32  },
    { s: [1, 4, 9, 16],        o: [20, 25, 30, 36],    c: 25  },
    { s: [121, 110, 100, 91],  o: [81, 83, 85, 79],    c: 83  },
  ];

  useEffect(() => { setStartTime(Date.now()); }, [round]);

  const handlePick = (v: number) => {
    const timeTaken = Date.now() - startTime;
    const isCorrect = v === patterns[round].c;
    const newResults = [...results, { correct: isCorrect, time: timeTaken }];
    setResults(newResults);
    if (round + 1 >= patterns.length) {
      const acc = newResults.filter(r => r.correct).length / patterns.length;
      const avg = newResults.reduce((s, r) => s + r.time, 0) / patterns.length;
      onComplete(acc, avg, 0, newResults.filter(r => r.correct).length, patterns.length);
    } else setRound(round + 1);
  };

  return (
    <TaskShell theme={t} icon="fa-puzzle-piece" title="Logic" subtitle="Find the number that completes the pattern" step={`Problem ${round + 1} / 3`}>
      {/* Sequence display */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 40, background: t.bg, padding: '24px', borderRadius: 16, border: `2px solid ${t.border}` }}>
        {patterns[round].s.map((n, i) => (
          <div key={i} style={{ width: 68, height: 68, background: '#fff', border: `2.5px solid ${t.border}`, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 800, color: t.text, boxShadow: '0 2px 8px rgba(0,0,0,0.07)', fontFamily: 'monospace' }}>
            {n}
          </div>
        ))}
        <div style={{ fontSize: 24, color: '#94A3B8', fontWeight: 700 }}>→</div>
        <div style={{ width: 68, height: 68, background: t.light, border: `3px dashed ${t.accent}`, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, color: t.accent, fontWeight: 900, animation: 'blink 1.2s ease-in-out infinite' }}>
          ?
        </div>
      </div>
      <style>{`@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.4} }`}</style>
      {/* Answer options */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14, maxWidth: 380, margin: '0 auto' }}>
        {patterns[round].o.map(opt => (
          <button key={opt} onClick={() => handlePick(opt)}
            style={{ padding: '22px', background: '#fff', border: `2.5px solid ${t.border}`, borderRadius: 14, fontWeight: 800, fontSize: 22, color: t.text, cursor: 'pointer', fontFamily: 'monospace', transition: 'all 0.12s', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}
            onMouseEnter={e => { e.currentTarget.style.background = t.light; e.currentTarget.style.borderColor = t.accent; e.currentTarget.style.color = t.accent; e.currentTarget.style.transform = 'scale(1.04)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = t.border; e.currentTarget.style.color = t.text; e.currentTarget.style.transform = 'scale(1)'; }}
          >{opt}</button>
        ))}
      </div>
    </TaskShell>
  );
};

// ─── FLOW CONTROLLER ─────────────────────────────────────────────────────────
export const CognitiveAssessmentFlow: React.FC<{
  onComplete: (stats: TaskStat[], features: any) => void;
  onBack: () => void;
}> = ({ onComplete, onBack }) => {
  const [step, setStep] = useState(1);
  const [classicStats, setClassicStats] = useState<TaskStat[]>([]);
  const [interactiveResults, setInteractiveResults] = useState<Partial<TaskResults>>({});
  const [prediction, setPrediction] = useState<PredictResponse | null>(null);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [featureScores, setFeatureScores] = useState<any>(null);

  const steps = ['Attention', 'Speed', 'Memory', 'Flexibility', 'Logic', 'Audio', 'Visual', 'Reasoning'];
  const stepAccent = ['#EA580C','#E11D48','#16A34A','#9333EA','#2563EB','#0891B2','#D97706','#7C3AED'];

  const handleClassicComplete = (name: string, acc: number, time: number, std: number, correct: number, total: number) => {
    const stat: TaskStat = { name, accuracy: acc, avgTime: time, stdDev: std, correctCount: correct, totalCount: total };
    setClassicStats(prev => {
      const ex = prev.findIndex(s => s.name === name);
      if (ex >= 0) { const u = [...prev]; u[ex] = stat; return u; }
      return [...prev, stat];
    });
    setStep(s => s + 1);
  };

  const handleAudioComplete = (r: { reactionTime: number; accuracy: number }) => {
    setInteractiveResults(p => ({ ...p, audio: r }));
    setStep(s => s + 1);
  };

  const handleImageComplete = (r: { correctSelections: number; timeTaken: number }) => {
    setInteractiveResults(p => ({ ...p, image: r }));
    setStep(s => s + 1);
  };

  const handleVideoComplete = (r: { correctAnswers: number; responseTime: number }) => {
    const final = { ...interactiveResults, video: r } as TaskResults;
    setInteractiveResults(final);
    setStep(9);
    processResults(final, classicStats);
  };

  const processResults = async (interactive: TaskResults, classic: TaskStat[]) => {
    setLoading(true);
    setBackendError(null);
    const interFeat = computeFeatureScores(interactive);
    const rawSpeed = classic.find(s => s.name === 'Speed')?.avgTime || 600;
    const merged = {
      speed:       Math.round((interFeat.speed + Math.max(0, Math.min(100, 100*(750-rawSpeed)/(750-280)))) / 2),
      accuracy:    Math.round((interFeat.accuracy + (classic.reduce((a,b) => a+b.accuracy,0)/Math.max(classic.length,1))*100) / 2),
      attention:   Math.round((interFeat.attention + (classic.find(s=>s.name==='Focus')?.accuracy||0)*100) / 2),
      memory:      Math.round((interFeat.memory + (classic.find(s=>s.name==='Memory')?.accuracy||0)*100) / 2),
      flexibility: Math.round((interFeat.flexibility + (classic.find(s=>s.name==='Flexibility')?.accuracy||0)*100) / 2),
      reasoning:   Math.round((interFeat.reasoning + (classic.find(s=>s.name==='Logic')?.accuracy||0)*100) / 2),
    };
    setFeatureScores(merged);
    try { setPrediction(await predict(merged)); }
    catch (err: any) { setBackendError(err.message || 'Backend unreachable.'); }
    finally { setLoading(false); }
  };

  const handleSkip = () => {
    if (step === 8) {
      const final = {
        audio: interactiveResults.audio || { reactionTime: 800, accuracy: 50 },
        image: interactiveResults.image || { correctSelections: 1, timeTaken: 15000 },
        video: { correctAnswers: 1, responseTime: 5000 },
      } as TaskResults;
      setInteractiveResults(final);
      setStep(9);
      processResults(final, classicStats);
      return;
    }
    if (step === 6 && !interactiveResults.audio) setInteractiveResults(p => ({ ...p, audio: { reactionTime: 800, accuracy: 50 } }));
    if (step === 7 && !interactiveResults.image) setInteractiveResults(p => ({ ...p, image: { correctSelections: 1, timeTaken: 15000 } }));
    setStep(s => s + 1);
  };

  const accent = stepAccent[(step - 1) % stepAccent.length] || '#4F46E5';

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 65px)', background: '#F8FAFC', fontFamily: 'inherit' }}>
      {/* Progress bar */}
      {step < 9 && (
        <div style={{ background: '#fff', borderBottom: '2px solid #E2E8F0', padding: '16px 40px', display: 'flex', alignItems: 'center', gap: 20 }}>
          <button onClick={() => step === 1 ? onBack() : setStep(s => s - 1)}
            style={{ width: 44, height: 44, borderRadius: 10, border: '2px solid #E2E8F0', background: '#fff', color: '#475569', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 16 }}>
            <i className="fas fa-arrow-left"></i>
          </button>

          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
              {steps.map((_, i) => (
                <div key={i} style={{ flex: 1, height: 6, borderRadius: 3, background: step > i+1 ? accent : step === i+1 ? accent : '#E2E8F0', opacity: step > i+1 ? 1 : step === i+1 ? 0.5 : 1, transition: 'all 0.3s' }}></div>
              ))}
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#475569' }}>
              {steps[step-1]} <span style={{ color: '#94A3B8', fontWeight: 500 }}>— Step {step} of 8</span>
            </div>
          </div>

          <button onClick={handleSkip}
            style={{ padding: '10px 20px', background: '#F1F5F9', border: '2px solid #E2E8F0', borderRadius: 10, color: '#64748B', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 700, fontSize: 14 }}>
            Skip →
          </button>
        </div>
      )}

      {/* Task area */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 40px' }}>
        <div style={{ width: '100%', maxWidth: 660 }}>
          {step === 1 && <AttentionTask  onComplete={(a,t,s,c,tot) => handleClassicComplete('Focus',      a,t,s,c,tot)} />}
          {step === 2 && <SpeedTask      onComplete={(a,t,s,c,tot) => handleClassicComplete('Speed',      a,t,s,c,tot)} />}
          {step === 3 && <MemoryTask     onComplete={(a,t,s,c,tot) => handleClassicComplete('Memory',     a,t,s,c,tot)} />}
          {step === 4 && <InhibitionTask onComplete={(a,t,s,c,tot) => handleClassicComplete('Flexibility',a,t,s,c,tot)} />}
          {step === 5 && <ReasoningTask  onComplete={(a,t,s,c,tot) => handleClassicComplete('Logic',      a,t,s,c,tot)} />}
          {step === 6 && <AudioTask onComplete={handleAudioComplete} />}
          {step === 7 && <ImageTask onComplete={handleImageComplete} />}
          {step === 8 && <VideoTask onComplete={handleVideoComplete} />}

          {step === 9 && (
            <div style={{ background: '#fff', border: '2px solid #E2E8F0', borderRadius: 20, padding: '48px 40px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }}>
              <h2 style={{ fontSize: 32, fontWeight: 800, color: '#0F172A', marginBottom: 8, textAlign: 'center' }}>Assessment Complete</h2>
              <p style={{ textAlign: 'center', color: '#64748B', fontSize: 16, marginBottom: 36 }}>Your cognitive profile is being analysed…</p>

              {loading && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, padding: '40px 0' }}>
                  <div style={{ width: 52, height: 52, border: '4px solid #E2E8F0', borderTop: '4px solid #4F46E5', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}></div>
                  <p style={{ color: '#64748B', fontWeight: 600, fontSize: 15 }}>Running ML analysis…</p>
                  <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                </div>
              )}

              {backendError && (
                <div style={{ background: '#FFF1F2', border: '2px solid #FECDD3', borderRadius: 16, padding: 32, textAlign: 'center' }}>
                  <i className="fas fa-exclamation-triangle" style={{ fontSize: 36, color: '#E11D48', marginBottom: 16, display: 'block' }}></i>
                  <p style={{ color: '#9F1239', fontWeight: 700, fontSize: 17, marginBottom: 8 }}>Backend Unreachable</p>
                  <p style={{ color: '#BE123C', fontSize: 14, marginBottom: 16 }}>{backendError}</p>
                  <p style={{ color: '#64748B', fontSize: 13 }}>Run <code style={{ background: '#F1F5F9', padding: '2px 8px', borderRadius: 4, fontFamily: 'monospace' }}>python app.py</code> on port 5000.</p>
                </div>
              )}

              {prediction && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div style={{ background: '#EEF2FF', border: '2px solid #C7D2FE', borderRadius: 14, padding: '20px 24px' }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#6366F1', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>Performance</div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: '#1E1B4B', marginBottom: 4 }}>{prediction.performance}</div>
                      <div style={{ fontSize: 13, color: '#6366F1', fontWeight: 600 }}>{Math.round(prediction.confidence * 100)}% confidence</div>
                    </div>
                    <div style={{ background: '#F0FDF4', border: '2px solid #BBF7D0', borderRadius: 14, padding: '20px 24px' }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#16A34A', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>Brain Type</div>
                      <div style={{ fontSize: 17, fontWeight: 800, color: '#14532D' }}>{prediction.brain_type.replace(/_/g, ' ')}</div>
                    </div>
                  </div>

                  <div style={{ background: '#FFFBEB', border: '2px solid #FDE68A', borderRadius: 14, padding: 24 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#D97706', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 14 }}>Cognitive Insights</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {prediction.insights.map((ins, i) => (
                        <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                          <span style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>💡</span>
                          <span style={{ fontSize: 15, color: '#1E293B', lineHeight: 1.6 }}>{ins}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ background: '#F0FDF4', border: '2px solid #BBF7D0', borderRadius: 14, padding: 24 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#16A34A', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 14 }}>Recommendations</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {prediction.recommendations.map((rec, i) => (
                        <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                          <span style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>✅</span>
                          <span style={{ fontSize: 15, color: '#1E293B', lineHeight: 1.6 }}>{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                    <button onClick={() => setStep(8)}
                      style={{ flex: 1, padding: '14px', background: '#fff', border: '2px solid #E2E8F0', color: '#475569', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 700, fontSize: 15 }}>
                      ← Back
                    </button>
                    <button onClick={() => onComplete(classicStats, { ...featureScores, brain_type: prediction.brain_type })}
                      style={{ flex: 2, padding: '14px', background: '#4F46E5', border: 'none', color: '#fff', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 700, fontSize: 15, boxShadow: '0 4px 16px rgba(79,70,229,0.3)' }}>
                      View Full Report →
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};