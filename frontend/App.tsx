import React, { useState } from 'react';
import { CognitiveAssessmentFlow } from './TaskComponents';
import { CognitiveProfile, CLUSTER_DETAILS, TaskStat, DYNAMIC_TIPS, NeuroType, NEURO_TIPS } from './types';

type ViewState =
  | 'WELCOME'
  | 'ASSESSMENT'
  | 'RESULTS_STATS'
  | 'RESULTS_TIPS'
  | 'RESULTS_RECOMMENDATION'
  | 'NEURO_SUPPORT'
  | 'ML_EXPLAINER';

interface MetricData {
  id: string; label: string; val: number;
  accent: string; accentBg: string; accentBorder: string;
}

const parseTip = (tip: string) => {
  const idx = tip.indexOf(':');
  if (idx === -1) return { title: tip, body: '' };
  return { title: tip.slice(0, idx).trim(), body: tip.slice(idx + 1).trim() };
};

// ─── Shared styles ────────────────────────────────────────────────────────────
const backBtn: React.CSSProperties = {
  background: '#fff', border: '1px solid #E2E8F0', color: '#475569',
  padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontSize: 15,
  fontFamily: 'inherit', fontWeight: 600,
};
const primaryBtn: React.CSSProperties = {
  background: '#4F46E5', border: 'none', color: '#fff',
  padding: '16px 36px', borderRadius: 12, cursor: 'pointer',
  fontSize: 16, fontWeight: 700, fontFamily: 'inherit',
  boxShadow: '0 4px 16px rgba(79,70,229,0.28)',
};
const card: React.CSSProperties = {
  background: '#fff', border: '1px solid #E2E8F0',
  borderRadius: 16, padding: '28px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
};
const tag: React.CSSProperties = {
  fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase',
  color: '#6366F1', background: '#EEF2FF', padding: '5px 12px',
  borderRadius: 6, display: 'inline-block',
};

// ─── Pill selector (reused across pages) ─────────────────────────────────────
const PillButton: React.FC<{
  label: string; number: number; active: boolean;
  accent: string; accentBg: string; onClick: () => void;
}> = ({ label, number, active, accent, accentBg, onClick }) => (
  <button onClick={onClick}
    style={{
      display: 'flex', alignItems: 'center', gap: 8,
      padding: '10px 16px',
      background: active ? accentBg : '#F8FAFC',
      border: `2px solid ${active ? accent : '#E2E8F0'}`,
      borderRadius: 40, cursor: 'pointer', fontFamily: 'inherit',
      transition: 'all 0.14s',
      boxShadow: active ? `0 2px 10px ${accent}28` : 'none',
    }}>
    <div style={{
      width: 24, height: 24, borderRadius: '50%',
      background: active ? accent : '#E2E8F0',
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    }}>
      <span style={{ fontSize: 11, fontWeight: 700, color: active ? '#fff' : '#94A3B8' }}>{number}</span>
    </div>
    <span style={{ fontSize: 13, fontWeight: 600, color: active ? accent : '#475569', whiteSpace: 'nowrap' }}>{label}</span>
  </button>
);

// ─── Detail card (reused across pages) ───────────────────────────────────────
const DetailCard: React.FC<{
  number: number; title: string; body: string;
  accent: string; accentBg: string; accentBorder: string;
}> = ({ number, title, body, accent, accentBg, accentBorder }) => (
  <div style={{ ...card, padding: '24px 28px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
      <div style={{
        width: 40, height: 40, borderRadius: 10,
        background: accentBg, border: `2px solid ${accentBorder}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <span style={{ fontSize: 15, fontWeight: 800, color: accent }}>{number}</span>
      </div>
      <h3 style={{ fontSize: 19, fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em', lineHeight: 1.2, margin: 0 }}>{title}</h3>
    </div>
    <div style={{ height: 2, background: accentBg, borderRadius: 2, marginBottom: 16 }} />
    <p style={{ fontSize: 15, color: '#334155', lineHeight: 1.9, margin: 0 }}>{body}</p>
  </div>
);

// ─── Tips data resolver — fixes missing REASONING key ────────────────────────
const getTipsData = (metricId: string, val: number) => {
  const key = metricId as keyof typeof DYNAMIC_TIPS;
  const cat = DYNAMIC_TIPS[key];
  const state: 'critical' | 'low' | 'high' = val > 75 ? 'high' : val < 45 ? 'critical' : 'low';
  if (cat) return cat[state] ?? null;
  const fallback = DYNAMIC_TIPS['FLEXIBILITY'];
  if (!fallback) return null;
  const d = fallback[state];
  if (!d) return null;
  return {
    ...d,
    title: d.title
      .replace('Cognitive Flexibility Needs Development', 'Logical Reasoning Needs Development')
      .replace('Building Adaptive Thinking', 'Building Analytical Thinking')
      .replace('Adaptive Thinking \u2014 A Competitive Advantage', 'Strong Reasoning \u2014 A Competitive Advantage'),
    headline: 'Logical reasoning drives your ability to spot patterns, evaluate arguments, and solve novel problems. Strengthening this dimension has compounding benefits across every other cognitive domain.',
  };
};

// ─── Page header block (reused) ───────────────────────────────────────────────
const PageHeader: React.FC<{ tagText: string; title: string; subtitle: string }> = ({ tagText, title, subtitle }) => (
  <div style={{ marginTop: 24, marginBottom: 32 }}>
    <span style={tag}>{tagText}</span>
    <h2 style={{ fontSize: 40, fontWeight: 800, letterSpacing: '-0.03em', color: '#0F172A', marginTop: 14, marginBottom: 8 }}>{title}</h2>
    <p style={{ fontSize: 17, color: '#64748B' }}>{subtitle}</p>
  </div>
);

// ─── Tips View ────────────────────────────────────────────────────────────────
const TipsView: React.FC<{ metrics: MetricData[]; onBack: () => void; onNext: () => void }> = ({ metrics, onBack, onNext }) => {
  const [activeMetric, setActiveMetric] = useState(0);
  const [activeTipIdx, setActiveTipIdx] = useState(0);

  const m = metrics[activeMetric];
  const data = getTipsData(m?.id, m?.val);
  const tip = data ? parseTip(data.tips[activeTipIdx]) : null;

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 40px' }}>
      <button onClick={onBack} style={backBtn}>← Back to Scores</button>
      <PageHeader tagText="Personalised Analysis" title="Improvement Plan" subtitle="Select a domain to explore your personalised recommendations." />

      {/* Domain selector pills */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
        {metrics.map((met, i) => (
          <button key={met.id} onClick={() => { setActiveMetric(i); setActiveTipIdx(0); }}
            style={{
              flex: 1, padding: '16px 12px', borderRadius: 12,
              border: `2px solid ${activeMetric === i ? met.accent : '#E2E8F0'}`,
              background: activeMetric === i ? met.accentBg : '#fff',
              cursor: 'pointer', fontFamily: 'inherit',
              boxShadow: activeMetric === i ? `0 4px 16px ${met.accent}20` : 'none',
              transition: 'all 0.15s',
            }}>
            <div style={{ fontSize: 34, fontWeight: 800, color: activeMetric === i ? met.accent : '#CBD5E1', lineHeight: 1, marginBottom: 4 }}>{met.val}</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: activeMetric === i ? met.accent : '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{met.label}</div>
            {i === 0 && <div style={{ fontSize: 11, color: '#6366F1', fontWeight: 700, marginTop: 4 }}>Needs most work</div>}
          </button>
        ))}
      </div>

      {data && tip && (
        <>
          {/* Row 1 — Score card + Overview */}
          <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 12, marginBottom: 12 }}>
            <div style={{ background: m.accentBg, border: `2px solid ${m.accentBorder}`, borderRadius: 14, padding: '22px' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: m.accent, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>{m.label} Score</div>
              <div style={{ fontSize: 64, fontWeight: 800, color: m.accent, lineHeight: 1, marginBottom: 10 }}>{m.val}</div>
              <div style={{ height: 5, background: 'rgba(0,0,0,0.08)', borderRadius: 3, overflow: 'hidden', marginBottom: 10 }}>
                <div style={{ height: '100%', width: `${m.val}%`, background: m.accent, borderRadius: 3, transition: 'width 0.8s cubic-bezier(0.16,1,0.3,1)' }} />
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: m.accent }}>
                {m.val < 40 ? '⚠ Critical Zone' : m.val < 60 ? 'Below Average' : m.val < 75 ? 'Average' : m.val < 88 ? 'Above Average' : '★ Excellent'}
              </div>
            </div>
            <div style={{ ...card, padding: '22px 26px' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Overview</div>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: '#0F172A', marginBottom: 10, lineHeight: 1.3 }}>{data.title}</h3>
              <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.85, margin: 0 }}>{data.headline}</p>
            </div>
          </div>

          {/* Row 2 — Strategy pills */}
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Strategies</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {data.tips.map((t, i) => (
                <PillButton key={i} label={parseTip(t).title} number={i + 1} active={activeTipIdx === i}
                  accent={m.accent} accentBg={m.accentBg} onClick={() => setActiveTipIdx(i)} />
              ))}
            </div>
          </div>

          {/* Row 3 — Detail */}
          <div style={{ marginBottom: 24 }}>
            <DetailCard number={activeTipIdx + 1} title={tip.title} body={tip.body}
              accent={m.accent} accentBg={m.accentBg} accentBorder={m.accentBorder} />
          </div>
        </>
      )}

      <button onClick={onNext} style={{ ...primaryBtn, width: '100%', padding: '18px', fontSize: 16 }}>
        See My Brain Type →
      </button>
    </div>
  );
};

// ─── Brain Type View ──────────────────────────────────────────────────────────
const BrainTypeView: React.FC<{
  clusterData: typeof CLUSTER_DETAILS[0];
  onBack: () => void;
  onHome: () => void;
  onRetake: () => void;
  onNeuroSupport: () => void;
  onHowItWorks: () => void;
}> = ({ clusterData, onBack, onHome, onRetake, onNeuroSupport, onHowItWorks }) => {
  const [activeStep, setActiveStep] = useState(0);

  const step = clusterData.steps[activeStep];
  const ci = step?.indexOf(':') ?? -1;
  const stepTitle = ci !== -1 ? step.slice(0, ci).trim() : '';
  const stepBody = ci !== -1 ? step.slice(ci + 1).trim() : step;

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 40px' }}>
      <button onClick={onBack} style={backBtn}>← Back to Plan</button>
      <PageHeader tagText="Your Brain Type" title={clusterData.title} subtitle={clusterData.description} />

      {/* Profile prose — full width */}
      <div style={{ ...card, padding: '22px 28px', marginBottom: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Profile</div>
        <p style={{ fontSize: 15, color: '#334155', lineHeight: 1.9, margin: 0 }}>{clusterData.profile}</p>
      </div>

      {/* Action plan label */}
      <div style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Action Plan</div>

      {/* Step pills */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        {clusterData.steps.map((s, i) => {
          const c = s.indexOf(':');
          const t = c !== -1 ? s.slice(0, c).trim() : `Step ${i + 1}`;
          return (
            <PillButton key={i} label={t} number={i + 1} active={activeStep === i}
              accent="#4F46E5" accentBg="#EEF2FF" onClick={() => setActiveStep(i)} />
          );
        })}
      </div>

      {/* Active step detail */}
      <div style={{ marginBottom: 16 }}>
        <DetailCard number={activeStep + 1} title={stepTitle} body={stepBody}
          accent="#4F46E5" accentBg="#EEF2FF" accentBorder="#C7D2FE" />
      </div>

      {/* Footer actions */}
      <div style={{ display: 'flex', gap: 10 }}>
        <button onClick={onHome} style={{ ...backBtn, flex: 1, padding: '14px' }}>← Home</button>
        <button onClick={onRetake} style={{ ...backBtn, flex: 1, padding: '14px' }}>Retake Assessment</button>
        <button onClick={onNeuroSupport}
          style={{ flex: 1, padding: '14px', background: '#F5F3FF', border: '2px solid #C4B5FD', color: '#7C3AED', borderRadius: 12, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 700, fontSize: 15 }}>
          Neurodiversity Support →
        </button>
        <button onClick={onHowItWorks} style={{ ...primaryBtn, flex: 1, padding: '14px', fontSize: 15 }}>How It Works →</button>
      </div>
    </div>
  );
};

// ─── Neurodiversity Support View ──────────────────────────────────────────────
const NeuroSupportView: React.FC<{
  selectedNeuroType: NeuroType;
  setSelectedNeuroType: (t: NeuroType) => void;
  onBack: () => void;
}> = ({ selectedNeuroType, setSelectedNeuroType, onBack }) => {
  const [activeTipIdx, setActiveTipIdx] = useState(0);

  const neuroOptions = [
    { label: 'ADHD', type: NeuroType.ADHD, accent: '#E11D48', accentBg: '#FFF1F2', accentBorder: '#FECDD3' },
    { label: 'Autism', type: NeuroType.AUTISM, accent: '#0284C7', accentBg: '#F0F9FF', accentBorder: '#7DD3FC' },
    { label: 'Dyslexia', type: NeuroType.DYSLEXIA, accent: '#D97706', accentBg: '#FFFBEB', accentBorder: '#FCD34D' },
    { label: 'Other', type: NeuroType.OTHER, accent: '#059669', accentBg: '#ECFDF5', accentBorder: '#6EE7B7' },
  ];

  const activeOption = neuroOptions.find(o => o.type === selectedNeuroType);
  const neuro = selectedNeuroType !== NeuroType.NONE ? NEURO_TIPS[selectedNeuroType] : null;
  const activeTip = neuro ? parseTip(neuro.tips[activeTipIdx]) : null;

  const handleSelect = (type: NeuroType) => {
    setSelectedNeuroType(type);
    setActiveTipIdx(0);
  };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 40px' }}>
      <button onClick={onBack} style={backBtn}>← Back to Brain Type</button>
      <PageHeader
        tagText="Neurodiversity Support"
        title="Tailored Strategies"
        subtitle="Select your neurodivergent profile to explore strategies built around how your brain works."
      />

      {/* Profile selector — large cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
        {neuroOptions.map(opt => {
          const active = selectedNeuroType === opt.type;
          return (
            <button key={opt.type} onClick={() => handleSelect(opt.type)}
              style={{
                padding: '20px 16px', borderRadius: 14, border: `2px solid ${active ? opt.accent : '#E2E8F0'}`,
                background: active ? opt.accentBg : '#fff', cursor: 'pointer', fontFamily: 'inherit',
                boxShadow: active ? `0 4px 16px ${opt.accent}22` : 'none', transition: 'all 0.15s',
                textAlign: 'center',
              }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>
                {opt.label === 'ADHD' ? '⚡' : opt.label === 'Autism' ? '🧩' : opt.label === 'Dyslexia' ? '📖' : '🌱'}
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, color: active ? opt.accent : '#475569' }}>{opt.label}</div>
            </button>
          );
        })}
      </div>

      {neuro && activeOption && activeTip && (
        <>
          {/* Row 1 — Description + overview */}
          <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 12, marginBottom: 12 }}>
            <div style={{ background: activeOption.accentBg, border: `2px solid ${activeOption.accentBorder}`, borderRadius: 14, padding: '22px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: 8 }}>
              <div style={{ fontSize: 48 }}>
                {activeOption.label === 'ADHD' ? '⚡' : activeOption.label === 'Autism' ? '🧩' : activeOption.label === 'Dyslexia' ? '📖' : '🌱'}
              </div>
              <div style={{ fontSize: 18, fontWeight: 800, color: activeOption.accent }}>{activeOption.label}</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: activeOption.accent, opacity: 0.7 }}>{neuro.tips.length} strategies</div>
            </div>
            <div style={{ ...card, padding: '22px 26px' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>About This Profile</div>
              <h3 style={{ fontSize: 17, fontWeight: 700, color: '#0F172A', marginBottom: 10, lineHeight: 1.3 }}>{neuro.title}</h3>
              <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.85, margin: 0 }}>{neuro.description}</p>
            </div>
          </div>

          {/* Row 2 — Strategy pills */}
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Strategies</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {neuro.tips.map((t, i) => (
                <PillButton key={i} label={parseTip(t).title} number={i + 1} active={activeTipIdx === i}
                  accent={activeOption.accent} accentBg={activeOption.accentBg} onClick={() => setActiveTipIdx(i)} />
              ))}
            </div>
          </div>

          {/* Row 3 — Detail */}
          <div style={{ marginBottom: 0 }}>
            <DetailCard number={activeTipIdx + 1} title={activeTip.title} body={activeTip.body}
              accent={activeOption.accent} accentBg={activeOption.accentBg} accentBorder={activeOption.accentBorder} />
          </div>
        </>
      )}

      {selectedNeuroType === NeuroType.NONE && (
        <div style={{ ...card, padding: '48px', textAlign: 'center', color: '#94A3B8' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>☝️</div>
          <p style={{ fontSize: 16, fontWeight: 600 }}>Select a profile above to see tailored strategies.</p>
        </div>
      )}
    </div>
  );
};

// ─── How It Works View ────────────────────────────────────────────────────────
const HowItWorksView: React.FC<{ onBack: () => void; onHome: () => void }> = ({ onBack, onHome }) => {
  const [activeFeature, setActiveFeature] = useState(0);

  const pipeline = [
    {
      step: '01', label: 'Task Engine', icon: 'fa-tasks',
      accent: '#6366F1', accentBg: 'rgba(99,102,241,0.12)',
      summary: '8 precision tasks',
      detail: 'Five classic cognitive paradigms — attention grid, speed targeting, sequence memory, Stroop inhibition, and number pattern reasoning — combined with three interactive audio-visual challenges (spoken word recognition, image memory, and video comprehension) generate a raw performance stream.',
    },
    {
      step: '02', label: 'Feature Extraction', icon: 'fa-sliders-h',
      accent: '#EC4899', accentBg: 'rgba(236,72,153,0.12)',
      summary: '6 cognitive dimensions',
      detail: 'Raw task outputs are normalised and combined into six feature scores: Speed (reaction velocity), Accuracy (mean correctness), Attention (sustained focus composite), Memory (recall fidelity), Flexibility (task-switching cost), and Reasoning (inferential quality). Each score sits on a 0–100 scale.',
    },
    {
      step: '03', label: 'Random Forest', icon: 'fa-tree',
      accent: '#10B981', accentBg: 'rgba(16,185,129,0.12)',
      summary: '100-tree classifier',
      detail: 'A Random Forest classifier with 100 decision trees — trained on 1,000+ synthetic and real sessions — maps your six feature scores to a performance tier: High, Moderate, or Low Performance. Each tree votes independently; the majority class wins. Confidence is the vote share of the winning class.',
    },
    {
      step: '04', label: 'K-Means Clustering', icon: 'fa-project-diagram',
      accent: '#F59E0B', accentBg: 'rgba(245,158,11,0.12)',
      summary: 'k=5 archetypes',
      detail: 'A K-Means clusterer (k=5, k-means++ initialisation, 20 restarts) assigns your feature vector to one of five centroid clusters. Each centroid is then labelled with a brain-type archetype using deterministic rules based on its coordinates — e.g. high accuracy + low speed → Precision Architect.',
    },
    {
      step: '05', label: 'Insight Engine', icon: 'fa-lightbulb',
      accent: '#8B5CF6', accentBg: 'rgba(139,92,246,0.12)',
      summary: 'Rule-based recommendations',
      detail: 'A rule-based insight engine on the backend evaluates your six scores against threshold conditions — e.g. speed < 45 and accuracy > 75 triggers the precision-first processing insight. Multiple rules can fire simultaneously, producing a personalised set of insights and concrete recommendations returned alongside the ML results.',
    },
  ];

  const features = [
    { name: 'Speed', desc: 'Reaction velocity across audio, image and video tasks', color: '#6366F1' },
    { name: 'Accuracy', desc: 'Mean correct responses across all task types', color: '#EC4899' },
    { name: 'Attention', desc: 'Audio accuracy + image accuracy composite', color: '#10B981' },
    { name: 'Memory', desc: 'Image recall accuracy score', color: '#F59E0B' },
    { name: 'Flexibility', desc: 'Task-switching and Stroop inhibition score', color: '#8B5CF6' },
    { name: 'Reasoning', desc: 'Video comprehension and logic accuracy', color: '#0EA5E9' },
  ];

  const archetypes = [
    { name: 'Precision Architect', rule: 'accuracy > 75, speed < 50', color: '#6366F1' },
    { name: 'Rapid-Fire Sprinter', rule: 'speed > 75, accuracy < 55', color: '#EC4899' },
    { name: 'Balanced Scholar', rule: 'speed > 70, accuracy > 70, memory > 70', color: '#10B981' },
    { name: 'Deliberate Analyst', rule: 'reasoning > 75, speed < 55', color: '#F59E0B' },
    { name: 'Adaptive Generalist', rule: 'balanced across all dimensions', color: '#8B5CF6' },
  ];

  const activePipeline = pipeline[activeFeature];

  return (
    <div style={{ minHeight: 'calc(100vh - 65px)', background: '#0F172A' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 40px' }}>

        {/* Back button — light on dark */}
        <button onClick={onBack}
          style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: '#94A3B8', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontSize: 15, fontFamily: 'inherit', fontWeight: 600 }}>
          ← Back to Results
        </button>

        {/* Header */}
        <div style={{ marginTop: 36, marginBottom: 48 }}>
          <span style={{ ...tag, background: 'rgba(99,102,241,0.2)', color: '#818CF8', border: '1px solid rgba(99,102,241,0.3)' }}>Architecture</span>
          <h2 style={{ fontSize: 52, fontWeight: 800, letterSpacing: '-0.04em', color: '#F1F5F9', marginTop: 16, marginBottom: 12, lineHeight: 1.05 }}>
            How It Works
          </h2>
          <p style={{ fontSize: 18, color: '#64748B', lineHeight: 1.7, maxWidth: 560 }}>
            A five-stage ML pipeline converts your task performance into a personalised cognitive profile.
          </p>
        </div>

        {/* Pipeline — horizontal step pills + detail */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 14 }}>Pipeline</div>
          <div style={{ display: 'flex', gap: 0, marginBottom: 16, background: 'rgba(255,255,255,0.04)', borderRadius: 14, border: '1px solid rgba(255,255,255,0.08)', overflow: 'hidden' }}>
            {pipeline.map((p, i) => {
              const active = activeFeature === i;
              return (
                <button key={i} onClick={() => setActiveFeature(i)}
                  style={{
                    flex: 1, padding: '16px 12px', background: active ? p.accentBg : 'transparent',
                    border: 'none', borderRight: i < pipeline.length - 1 ? '1px solid rgba(255,255,255,0.06)' : 'none',
                    cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s',
                    borderBottom: active ? `3px solid ${p.accent}` : '3px solid transparent',
                  }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: active ? p.accent : '#475569', marginBottom: 6, letterSpacing: '0.08em' }}>{p.step}</div>
                  <i className={`fas ${p.icon}`} style={{ fontSize: 18, color: active ? p.accent : '#475569', marginBottom: 8, display: 'block' }}></i>
                  <div style={{ fontSize: 13, fontWeight: 700, color: active ? '#F1F5F9' : '#64748B' }}>{p.label}</div>
                  <div style={{ fontSize: 11, color: active ? p.accent : '#475569', marginTop: 4, fontWeight: 600 }}>{p.summary}</div>
                </button>
              );
            })}
          </div>

          {/* Active pipeline detail */}
          <div style={{ background: activePipeline.accentBg, border: `1px solid ${activePipeline.accent}40`, borderRadius: 14, padding: '24px 28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: activePipeline.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <i className={`fas ${activePipeline.icon}`} style={{ fontSize: 18, color: '#fff' }}></i>
              </div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: activePipeline.accent, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Stage {activePipeline.step}</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#F1F5F9', letterSpacing: '-0.02em' }}>{activePipeline.label}</div>
              </div>
            </div>
            <div style={{ height: 1, background: `${activePipeline.accent}30`, marginBottom: 16 }} />
            <p style={{ fontSize: 15, color: '#CBD5E1', lineHeight: 1.9, margin: 0 }}>{activePipeline.detail}</p>
          </div>
        </div>

        {/* Bottom two columns: features + archetypes */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 36 }}>

          {/* Feature dimensions */}
          <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '24px' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 18 }}>Six Feature Dimensions</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {features.map(f => (
                <div key={f.name} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: f.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#F1F5F9', minWidth: 90 }}>{f.name}</span>
                  <span style={{ fontSize: 13, color: '#64748B', lineHeight: 1.5 }}>{f.desc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Brain type archetypes */}
          <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '24px' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 18 }}>Brain Type Archetypes</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {archetypes.map(a => (
                <div key={a.name} style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: a.color, flexShrink: 0, marginTop: 5 }} />
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#F1F5F9' }}>{a.name}</div>
                    <div style={{ fontSize: 12, color: '#475569', fontFamily: 'monospace', marginTop: 2 }}>{a.rule}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <button onClick={onHome}
          style={{ ...primaryBtn, width: '100%', padding: '18px', fontSize: 16 }}>
          Return Home
        </button>
      </div>
    </div>
  );
};

// ─── App ──────────────────────────────────────────────────────────────────────
const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('WELCOME');
  const [taskStats, setTaskStats] = useState<TaskStat[]>([]);
  const [currentProfile, setCurrentProfile] = useState<CognitiveProfile | null>(null);
  const [selectedNeuroType, setSelectedNeuroType] = useState<NeuroType>(NeuroType.NONE);

  const BRAIN_TYPE_TO_CLUSTER: Record<string, number> = {
    PRECISION_ARCHITECT: 0, RAPID_FIRE_SPRINTER: 1,
    BALANCED_SCHOLAR: 2, DELIBERATE_ANALYST: 4, ADAPTIVE_GENERALIST: 7,
  };

  const handleAssessmentComplete = (stats: TaskStat[], features: any) => {
    const clusterKey = BRAIN_TYPE_TO_CLUSTER[features.brain_type] ?? 7;
    setCurrentProfile({
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      attentionScore: features.attention,
      speedScore: features.speed,
      memoryScore: features.memory,
      flexibilityScore: features.flexibility,
      reasoningScore: features.reasoning,
      overallAccuracy: Math.round(features.accuracy),
      cluster: clusterKey,
      taskStats: stats,
    });
    setTaskStats(stats);
    setView('RESULTS_STATS');
  };

  const getMetrics = (): MetricData[] => {
    if (!currentProfile) return [];
    return [
      { id: 'ATTENTION',   label: 'Attention',   val: currentProfile.attentionScore,   accent: '#059669', accentBg: '#ECFDF5', accentBorder: '#6EE7B7' },
      { id: 'MEMORY',      label: 'Memory',      val: currentProfile.memoryScore,      accent: '#7C3AED', accentBg: '#F5F3FF', accentBorder: '#C4B5FD' },
      { id: 'FLEXIBILITY', label: 'Flexibility', val: currentProfile.flexibilityScore, accent: '#D97706', accentBg: '#FFFBEB', accentBorder: '#FCD34D' },
      { id: 'REASONING',   label: 'Logic',       val: currentProfile.reasoningScore,   accent: '#0284C7', accentBg: '#F0F9FF', accentBorder: '#7DD3FC' },
    ].sort((a, b) => a.val - b.val);
  };

  const clusterData = currentProfile ? CLUSTER_DETAILS[currentProfile.cluster ?? 0] : null;

  return (
    <div style={{ minHeight: '100vh', background: '#F8FAFC', color: '#0F172A', fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .fade-in { animation: fadeIn 0.4s ease forwards; }
        @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.35} }
        button { transition: all 0.14s; }
        button:not(:disabled):hover { opacity: 0.82; }
      `}</style>

      {/* HEADER */}
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 40px', borderBottom: '1px solid #E2E8F0', background: '#fff', position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 9, background: '#4F46E5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-brain" style={{ fontSize: 16, color: '#fff' }}></i>
          </div>
          <span style={{ fontWeight: 800, fontSize: 18, letterSpacing: '-0.02em', color: '#0F172A' }}>
            BrainProfile<span style={{ color: '#4F46E5' }}>AI</span>
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10B981', animation: 'pulse 2s ease-in-out infinite' }}></div>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#10B981' }}>ML Active</span>
        </div>
      </header>

      {/* WELCOME */}
      {view === 'WELCOME' && (
        <div className="fade-in" style={{ minHeight: 'calc(100vh - 65px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 40px', background: '#fff' }}>
          <div style={{ textAlign: 'center', maxWidth: 700 }}>
            <span style={tag}>Neural Assessment Platform</span>
            <h1 style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.04, letterSpacing: '-0.04em', marginTop: 28, marginBottom: 24, color: '#0F172A' }}>
              Understand your<br /><span style={{ color: '#4F46E5' }}>cognitive profile</span>
            </h1>
            <p style={{ fontSize: 20, color: '#64748B', lineHeight: 1.75, maxWidth: 530, margin: '0 auto 52px' }}>
              Eight precision tasks measure speed, memory, attention, flexibility and reasoning — then AI classifies your unique brain type and generates a personalised improvement plan.
            </p>
            <button onClick={() => { setTaskStats([]); setCurrentProfile(null); setView('ASSESSMENT'); }}
              style={{ ...primaryBtn, padding: '22px 60px', fontSize: 19 }}>
              Begin Assessment
            </button>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 60, marginTop: 64 }}>
              {[['8', 'Cognitive Tasks'], ['~12 min', 'Duration'], ['6', 'Brain Metrics']].map(([n, l]) => (
                <div key={l} style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 34, fontWeight: 800, color: '#4F46E5', letterSpacing: '-0.03em' }}>{n}</div>
                  <div style={{ fontSize: 15, color: '#94A3B8', marginTop: 5, fontWeight: 500 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ASSESSMENT */}
      {view === 'ASSESSMENT' && (
        <div style={{ minHeight: 'calc(100vh - 65px)', background: '#F8FAFC' }}>
          <CognitiveAssessmentFlow onComplete={handleAssessmentComplete} onBack={() => setView('WELCOME')} />
        </div>
      )}

      {/* RESULTS — SCORES */}
      {view === 'RESULTS_STATS' && currentProfile && (
        <div className="fade-in" style={{ maxWidth: 1000, margin: '0 auto', padding: '52px 40px' }}>
          <button onClick={() => setView('WELCOME')} style={backBtn}>← Home</button>

          <div style={{ marginTop: 28, marginBottom: 48 }}>
            <span style={tag}>Session Complete</span>
            <h2 style={{ fontSize: 44, fontWeight: 800, letterSpacing: '-0.03em', color: '#0F172A', marginTop: 16, marginBottom: 10 }}>Your Brain Scores</h2>
            <p style={{ fontSize: 18, color: '#64748B' }}>How you performed across each cognitive dimension.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 20, marginBottom: 28 }}>
            {getMetrics().map((m, i) => (
              <div key={m.id} style={{ ...card, borderColor: i === 0 ? m.accentBorder : '#E2E8F0', background: i === 0 ? m.accentBg : '#fff', borderWidth: i === 0 ? 2 : 1 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: i === 0 ? m.accent : '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
                  {m.label}{i === 0 ? ' — Focus Here' : ''}
                </div>
                <div style={{ fontSize: 60, fontWeight: 800, color: m.accent, lineHeight: 1, marginBottom: 18, letterSpacing: '-0.02em' }}>{m.val}</div>
                <div style={{ height: 7, background: 'rgba(0,0,0,0.07)', borderRadius: 4, overflow: 'hidden', marginBottom: 12 }}>
                  <div style={{ height: '100%', width: `${m.val}%`, background: m.accent, borderRadius: 4, transition: 'width 1s cubic-bezier(0.16,1,0.3,1)' }}></div>
                </div>
                <div style={{ fontSize: 14, color: '#64748B', fontWeight: 500 }}>
                  {m.val < 40 ? 'Critical' : m.val < 60 ? 'Below avg' : m.val < 75 ? 'Average' : m.val < 88 ? 'Above avg' : 'Excellent'}
                </div>
              </div>
            ))}
          </div>

          <div style={{ ...card, display: 'flex', alignItems: 'center', gap: 24, marginBottom: 44 }}>
            <div style={{ width: 60, height: 60, borderRadius: 14, background: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <i className="fas fa-bullseye" style={{ fontSize: 24, color: '#4F46E5' }}></i>
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Overall Accuracy</div>
              <div style={{ fontSize: 44, fontWeight: 800, color: '#0F172A', letterSpacing: '-0.03em', lineHeight: 1 }}>{currentProfile.overallAccuracy}%</div>
            </div>
          </div>

          <button onClick={() => setView('RESULTS_TIPS')} style={{ ...primaryBtn, width: '100%', padding: '22px', fontSize: 18 }}>
            View My Personalised Improvement Plan →
          </button>
        </div>
      )}

      {/* RESULTS — TIPS */}
      {view === 'RESULTS_TIPS' && currentProfile && (
        <div className="fade-in">
          <TipsView metrics={getMetrics()} onBack={() => setView('RESULTS_STATS')} onNext={() => setView('RESULTS_RECOMMENDATION')} />
        </div>
      )}

      {/* RESULTS — BRAIN TYPE */}
      {view === 'RESULTS_RECOMMENDATION' && currentProfile && clusterData && (
        <div className="fade-in">
          <BrainTypeView
            clusterData={clusterData}
            onBack={() => setView('RESULTS_TIPS')}
            onHome={() => setView('WELCOME')}
            onRetake={() => { setTaskStats([]); setCurrentProfile(null); setView('ASSESSMENT'); }}
            onNeuroSupport={() => setView('NEURO_SUPPORT')}
            onHowItWorks={() => setView('ML_EXPLAINER')}
          />
        </div>
      )}

      {/* NEURODIVERSITY SUPPORT */}
      {view === 'NEURO_SUPPORT' && (
        <div className="fade-in">
          <NeuroSupportView
            selectedNeuroType={selectedNeuroType}
            setSelectedNeuroType={setSelectedNeuroType}
            onBack={() => setView('RESULTS_RECOMMENDATION')}
          />
        </div>
      )}

      {/* ML EXPLAINER */}
      {view === 'ML_EXPLAINER' && (
        <div className="fade-in">
          <HowItWorksView
            onBack={() => setView('RESULTS_RECOMMENDATION')}
            onHome={() => setView('WELCOME')}
          />
        </div>
      )}
    </div>
  );
};

export default App;