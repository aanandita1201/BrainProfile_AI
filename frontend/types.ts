export interface TaskStat {
  name: string;
  accuracy: number;
  avgTime: number;
  stdDev: number;
  correctCount: number;
  totalCount: number;
}

export interface CognitiveProfile {
  id: string;
  timestamp: number;
  attentionScore: number;
  speedScore: number;
  memoryScore: number;
  flexibilityScore: number;
  reasoningScore: number;
  overallAccuracy: number;
  cluster?: number;
  taskStats?: TaskStat[];
}

export enum ClusterLabel {
  PRECISION_ARCHITECT = 0,
  RAPID_FIRE_SPRINTER = 1,
  BALANCED_SCHOLAR = 2,
  CHAOTIC_GENIUS = 3,
  DELIBERATE_ANALYST = 4,
  FOCUSED_LATENCY = 5,
  RAM_LIMIT_PROCESSOR = 6,
  ADAPTIVE_GENERALIST = 7,
  UNCATEGORIZED = 8
}

export enum NeuroType {
  NONE = 'NONE',
  ADHD = 'ADHD',
  AUTISM = 'AUTISM',
  DYSLEXIA = 'DYSLEXIA',
  OTHER = 'OTHER'
}

export const NEURO_TIPS: Record<NeuroType, { title: string; description: string; tips: string[] }> = {
  [NeuroType.NONE]: { title: '', description: '', tips: [] },

  [NeuroType.ADHD]: {
    title: 'ADHD-Informed Strategy',
    description:
      'Your assessment profile reflects a brain optimised for novelty and urgency — high bursts of speed and attention when stimulated, with more variability on sustained or repetitive tasks. This is a feature of ADHD, not a flaw. The strategies below work with your dopamine system rather than against it.',
    tips: [
      'Body Doubling for Deep Work: Work in the physical or virtual presence of another person, even silently over a video call. The social accountability signal activates the ADHD brain\'s "performance mode" — many people with ADHD report 2–3× longer focus sessions this way. Apps like Focusmate formalise this into 50-minute structured sessions.',
      'The 10-Minute Commitment Rule: When starting any task feels impossible, commit only to 10 minutes. Set a loud physical timer (not a phone), begin, and give yourself full permission to stop at the bell. In practice, the hardest part is starting — once the brain engages with a task, momentum usually continues. This hack bypasses the activation energy barrier that ADHD creates.',
      'Externalise Your Working Memory: Your working memory score shows vulnerability to overload. Stop relying on your internal mental workspace for anything that can be written down. Keep a physical notepad at your desk for every thought, idea, and task that surfaces during work — not a digital app, which introduces distraction. Review and process these notes at the end of each session.',
      'Strategic Use of Stimulation: Low-stimulation environments often underperform for ADHD brains. Experiment with brown noise, lo-fi music, or ambient coffee-shop audio (available on YouTube or apps like Brain.fm) during focus sessions. The goal is a consistent, non-distracting background signal that raises your baseline arousal to the focus threshold without capturing attention.',
      'Time Blocking with Visual Anchors: Digital calendars are easy to ignore. Use a large physical weekly calendar or a whiteboard visible from your workspace. Block time in 90-minute chunks (the brain\'s natural ultradian focus rhythm), colour-code categories, and physically cross off completed blocks. The visual reward of crossing off activates the same dopamine pathway that ADHD brains are seeking.',
    ],
  },

  [NeuroType.AUTISM]: {
    title: 'Autism-Informed Strategy',
    description:
      'Your precision and accuracy scores suggest a detail-oriented, systematic processing style — a hallmark strength of many autistic individuals. Your profile likely shows strength in tasks with clear rules and predictable patterns, with more variability on open-ended or socially-framed tasks. These strategies build on that foundation.',
    tips: [
      'Sensory Load Management as a Cognitive Resource: Sensory processing demands compete directly with cognitive resources. If your environment contains unpredictable auditory input (open offices, background conversations), noise-cancelling headphones are not a preference — they are a performance tool. Reducing sensory load frees up attentional bandwidth measurably shown in research to improve task performance in autistic individuals.',
      'Structured Transition Routines Between Tasks: Flexibility scores often reflect difficulty with abrupt context switching, not an inability to multitask. Create a brief, fixed "transition ritual" between different types of work — for example: close all tabs, write a one-sentence summary of what you just completed, drink water, open the next task. The predictability of the ritual reduces the cognitive friction of switching.',
      'Deep Dive Learning via Special Interest Bridges: Memory consolidation is significantly stronger when new information is connected to existing high-interest knowledge. If you have a domain of deep expertise, deliberately map new learning onto its structure. For example, if you know music theory deeply, learn programming concepts through music analogies. This isn\'t a workaround — it\'s how memory encoding works most efficiently.',
      'Explicit Social Script Preparation: If your work or study involves collaborative or social performance tasks, scripting is a legitimate high-performance technique. Prepare explicit verbal scripts for common scenarios (meetings, presentations, check-ins). Knowing exactly what you will say eliminates the real-time social processing load, freeing your full cognitive capacity for the actual content.',
      'Predictable Environment Design: Cognitive performance is tightly coupled to environmental consistency for detail-focused brains. Standardise your workspace layout, your daily start sequence, and your tooling. Unexpected environmental changes should be anticipated and planned for — a five-minute "environment scan" at the start of each session can prevent the derailment caused by unexpected changes.',
    ],
  },

  [NeuroType.DYSLEXIA]: {
    title: 'Dyslexia-Informed Strategy',
    description:
      'Your logic and flexibility scores likely reflect strong big-picture and spatial reasoning — research consistently shows dyslexic thinkers excel at pattern recognition, narrative comprehension, and systems thinking. The strategies below reduce the decoding overhead that competes with these strengths, letting your reasoning capacity do what it does best.',
    tips: [
      'Text-to-Speech as a Cognitive Equaliser: Reading decoding consumes working memory that could be used for comprehension and analysis. Use text-to-speech tools (Natural Reader, Speechify, or the built-in OS reader) for all long-form reading. This removes the bottleneck entirely — you process the content at your full cognitive capacity, not at your phonological decoding speed. Many dyslexic professionals report this as a transformative productivity change.',
      'Spatial and Visual Note-Taking Systems: Linear written notes are optimised for phonological processors, which puts dyslexic brains at a disadvantage. Switch to mind maps (try Miro, Obsidian canvas, or paper) and sketch-notes that use spatial layout to encode relationships. Your brain\'s natural strength in visualising systems makes this format significantly more effective than bullet-point lists.',
      'Font and Display Optimisation: Certain typefaces significantly reduce visual crowding for dyslexic readers. Set your browser, document editor, and reading apps to use OpenDyslexic, Lexie Readable, or simply a well-spaced sans-serif like Arial at 14–16pt with 1.5× line height and increased letter spacing. These adjustments measurably reduce reading error rates and reading time in multiple studies.',
      'Audio-First Information Capture: When learning new material, prioritise audio and video sources over text where available — lectures, podcasts, voice memos, and video tutorials. When you need to capture your own thoughts, speak them first using voice-to-text (your phone\'s voice memo app, or tools like Otter.ai) and clean up the transcript rather than writing from scratch.',
      'Leverage Narrative and Pattern Strengths: Your reasoning scores suggest strong ability to extract the logic from a situation. Double down on this: when tackling complex problems, narrate them aloud or to a trusted person before writing anything. The act of spoken explanation forces the pattern-finding process your brain excels at, producing clearer thinking than the writing-first approach most systems assume.',
    ],
  },

  [NeuroType.OTHER]: {
    title: 'Neuro-Inclusive Strategy',
    description:
      'Every brain has a unique performance fingerprint. Your profile shows a specific mix of strengths and variable zones that doesn\'t fit a single label — and that\'s worth understanding precisely rather than approximating. These strategies are designed for high self-awareness and systematic optimisation regardless of diagnosis.',
    tips: [
      'Map Your Personal Peak Performance Window: Cognitive performance fluctuates by 20–40% across the day based on your chronotype and sleep cycle. For one week, rate your mental sharpness on a 1–10 scale every two hours from waking to sleeping. You\'ll identify a clear 2–4 hour peak window — protect that time ruthlessly for your highest-leverage cognitive work (reasoning, writing, complex decisions) and move administrative tasks to your low periods.',
      'Energy Accounting for Cognitive Load: Not all tasks cost the same mental energy, and the cost varies by individual. Start tracking which types of tasks leave you depleted vs. energised. After each work block, log the task type and your energy level. Over two weeks, patterns emerge — you\'ll see which cognitive domains drain you fastest and can schedule recovery time (non-screen, low-demand activity) after your most expensive work.',
      'Environment as a Cognitive Tool: Your attentional scores suggest your performance is environment-sensitive. Run a controlled experiment over two weeks: vary one environmental variable at a time (lighting level, background sound, temperature, desk clutter) and track your output quality and duration. Most people discover 2–3 specific conditions that dramatically shift their focus capacity — conditions that no generic advice would have predicted.',
      'Spaced Repetition for Durable Learning: If memory consolidation is a variable in your profile, the single highest-leverage intervention is spaced repetition. Use Anki (free, cross-platform) to convert any knowledge you need to retain into flashcard form. The algorithm surfaces cards at the exact moment before forgetting — making your review time 5–10× more efficient than rereading. 15 minutes per day compounds into deep, lasting knowledge.',
      'Deliberate Recovery as Performance Infrastructure: High cognitive output is only sustainable with structured recovery. Schedule one complete cognitive rest period per day (20–30 minutes of no screens, no content consumption — walking, lying down, or light stretching). Research on mental fatigue shows this single intervention improves afternoon performance more than caffeine. Treat it as non-negotiable infrastructure, not a reward.',
    ],
  },
};

export interface TipDetail {
  title: string;
  headline: string;
  tips: string[];
}

export const DYNAMIC_TIPS: Record<string, Record<string, TipDetail>> = {
  SPEED: {
    critical: {
      title: 'Processing Speed Needs Attention',
      headline:
        'Your reaction times were significantly slower than baseline. This is rarely about intelligence — it most commonly reflects fatigue, sleep deficit, dehydration, or high cognitive load from a demanding environment. Before treating this as a fixed trait, address the physiological variables first.',
      tips: [
        'Prioritise Sleep Architecture Over Duration: A single night of 6-hour sleep reduces reaction speed by a measurable amount equivalent to mild intoxication in research settings. But total hours matter less than sleep quality. Aim for consistent sleep and wake times (within 30 minutes, including weekends) to stabilise your circadian rhythm. Avoid screens for 45 minutes before bed — blue light suppresses melatonin and delays sleep onset by 60–90 minutes on average.',
        'Hydration as a Cognitive Input: Even mild dehydration (1–2% of body weight in fluid loss) impairs processing speed and working memory measurably. Before any cognitively demanding session, drink 400–500ml of water. Keep a large water bottle visible on your desk — visibility drives consumption. If your urine is darker than pale yellow, your cognitive performance is already impaired.',
        'Reaction Training with Specific Drills: Reaction speed is trainable — it is partly a hardware property of nerve conduction velocity, but largely a software property of anticipation and pattern recognition. Spend 10 minutes daily on a reaction training tool (Human Benchmark, Lumosity\'s reaction tasks, or even video games like rhythm games). Research shows measurable improvement in 3–4 weeks with consistent daily practice.',
        'Reduce Cognitive Load Before High-Speed Tasks: Slow reaction times in an assessment context often mean your working memory is already full before you begin. Before speed-critical work, do a "brain dump" — write down everything you\'re currently holding in your head (tasks, worries, ideas) onto paper. This clears mental RAM, and multiple studies show it improves subsequent task performance including reaction speed.',
        'Caffeine Timing for Speed Tasks: If you use caffeine, timing matters significantly. Caffeine reaches peak blood concentration 45–60 minutes after consumption and has a half-life of 5–6 hours. Consuming it immediately before a task misses the peak window. Plan caffeine intake 45 minutes before speed-critical work, and avoid it after 2pm to prevent sleep architecture disruption that degrades the next day\'s processing speed.',
      ],
    },
    low: {
      title: 'Building Faster Processing',
      headline:
        'Your processing speed is functional but below its potential. This zone typically reflects undertrained reaction systems and suboptimal cognitive hygiene rather than a fundamental limitation. Speed is one of the most trainable cognitive dimensions — the gains from targeted practice are measurable within weeks.',
      tips: [
        'Daily Micro-Training on Reaction Tasks: Dedicate 10 focused minutes per day to reaction training — Human Benchmark\'s reaction time test, or rhythm-based games like osu! or Beat Saber. The key is deliberate practice with immediate feedback, not passive play. Track your average each week. Most people see 15–25% improvement in simple reaction time over 4–6 weeks of consistent training.',
        'Reduce Decision Fatigue to Free Processing Speed: Slower reactions are often caused by unnecessary deliberation at moments that should be automatic. Identify routine decisions in your day (what to wear, what to eat for breakfast, your morning routine sequence) and systematise them. Decision fatigue is cumulative — every micro-decision depletes the resource pool available for fast cognitive processing later in the day.',
        'Peripheral Vision Exercises: Much of processing speed in real-world tasks involves taking in more visual information per unit time. Practise expanding your attentional field: sit in a public space and, without moving your eyes, try to identify objects and movement at the edges of your visual field. This trains the peripheral attention system that underlies rapid environmental scanning.',
        'Active Reading to Train Processing Rate: Slow information processing often manifests in reading speed. Use a pointer (finger or pen) moving under each line as you read, and try to match or slightly exceed your comfortable pace. Gradually increase speed over weeks. This trains your visual processing system to intake information faster, and the gains transfer partially to other speed domains.',
        'Physical Exercise\'s Direct Effect on Processing Speed: Aerobic exercise (150+ minutes per week at moderate intensity) has one of the strongest evidence bases for improving processing speed in healthy adults — more than any cognitive training app. The mechanism is cerebral blood flow and BDNF (brain-derived neurotrophic factor) production. Even a 20-minute brisk walk before cognitively demanding work produces same-session speed improvements.',
      ],
    },
    high: {
      title: 'Leverage Your Fast Processing',
      headline:
        'Your processing speed is a genuine cognitive asset — you take in and respond to information faster than most. The risk with high speed is trading accuracy for pace, and undervaluing the slower, deliberate reasoning that your fast instincts can sometimes skip over. The strategies here help you use this strength intentionally.',
      tips: [
        'Channel Speed into High-Frequency Decision Domains: Fast processing is most valuable in domains where decision volume is high and the cost of individual errors is low — triage, scanning, prioritisation, real-time communication. Deliberately take on roles and tasks that leverage this: moderating discussions, rapid prototyping, competitive analysis, or any workflow that rewards throughput.',
        'Build Accuracy Checkpoints Into Fast Workflows: High-speed processors are disproportionately vulnerable to pattern-matching errors — the brain fills in expected information rather than reading what\'s actually there. Counter this by building a mandatory slow-scan checkpoint into any high-stakes work before it leaves your hands. A structured checklist (not memory-based) forces engagement with each item individually.',
        'Avoid Boredom-Driven Errors: Fast processors tend to disengage from tasks they\'ve mentally completed before the task is actually done — leading to careless errors in the final stretch. When you notice the urge to rush the last portion of a task, treat it as a signal to pause deliberately. A 30-second pause followed by a focused final review catches a disproportionate number of errors.',
        'Develop the Complementary Skill of Deep Patience: Fast processing can create impatience with slower thinkers and longer deliberation processes — this is a relationship and collaboration liability. Practise active listening in conversations: your goal is to fully receive what\'s being said before formulating a response. The discipline of temporary suspension of your fast-response instinct builds collaboration quality.',
        'Use Your Speed for First Drafts, Not Final Ones: In any creative or analytical domain, your speed advantage is most powerful in the generative phase — getting ideas out fast, drafting quickly, scanning large bodies of material. Adopt a two-pass workflow: use speed for the first pass (breadth, volume, coverage), then deliberately slow down for the refinement pass (depth, accuracy, coherence).',
      ],
    },
  },

  ATTENTION: {
    critical: {
      title: 'Attention and Focus Needs Rebuilding',
      headline:
        'Your attention score indicates significant difficulty filtering distractions and sustaining focus on a single target. This is one of the most common and most improvable cognitive issues in modern environments — the combination of smartphone notifications, open-plan offices, and always-on digital communication has degraded attentional capacity across the population. Rebuilding it requires deliberate environmental redesign, not just willpower.',
      tips: [
        'Implement Strict Single-Tasking Sessions: Multitasking is neurologically impossible — what we call multitasking is rapid task-switching, and each switch costs 15–25 minutes of focus recovery time (the "attention residue" effect, per Gloria Mark\'s research). Design your work in dedicated single-task blocks: one browser tab, one application, one objective. Close everything else. Use a full-screen mode or distraction-blocking app (Freedom, Cold Turkey) during these sessions.',
        'Phone Separation as an Attentional Intervention: Research shows that the mere presence of a smartphone on a desk — even face down, even silent — reduces available working memory and focus capacity, because part of your attentional system is passively monitoring it. During focus sessions, place your phone in another room or in a drawer you cannot see. This single intervention measurably improves attention scores in controlled studies.',
        'Attention Restoration via Nature Exposure: Sustained directed attention depletes a specific cognitive resource. Attention Restoration Theory (Kaplan) shows that exposure to natural environments — even 20 minutes in a park, or viewing natural scenes through a window — restores this resource more effectively than any other break activity. Build one nature-exposure break into each half-day of demanding work.',
        'Rebuild Focus Capacity with Timed Practice: Attention span is a muscle with measurable capacity that atrophies from disuse. Start with what you can do: if 15 minutes of uninterrupted focus is your current ceiling, practise 15-minute blocks daily for one week. Then extend to 20, 25, and 30 over four weeks. The goal is progressive overload applied to your attentional system — the same principle that makes physical training work.',
        'Address Sleep Debt First: Sustained attention is one of the first and most severely affected cognitive functions under sleep deprivation. A person who has slept 6 hours for two consecutive weeks performs on attention tasks as poorly as someone who has been awake for 24 hours straight — and they typically don\'t notice the impairment. If your sleep is inconsistent, this is the highest-leverage intervention before any other attention strategy will work.',
      ],
    },
    low: {
      title: 'Strengthening Sustained Attention',
      headline:
        'Your attention is functional but losing ground to distraction faster than it should. This is the most common profile in today\'s knowledge-worker environment — you can focus, but your sessions are shorter than they could be and interruptions cost you more recovery time than they should. The interventions below are specifically designed to extend your focus window and reduce recovery time.',
      tips: [
        'Use the Pomodoro Technique with Growing Intervals: The classic Pomodoro (25 minutes focus, 5 minutes break) is a good starting point, but the real goal is progressive extension. Once 25-minute sessions feel comfortable, move to 30, then 35, then 45-minute sessions. Track how long you can sustain genuine focus before your mind wanders noticeably — this number is your current attentional capacity ceiling, and you\'re training it to rise.',
        'Design Your Distraction-Resistant Environment: Identify your three most common attention-breakers (most people report: phone notifications, email, and ambient noise). Systematically eliminate each one during focus sessions: notification silence, email client closed, noise-cancelling headphones or white noise. You cannot rely on willpower to resist distractions that are continuously present — the environment must do the work.',
        'Implementation Intentions to Prevent Mind-Wandering: Research by Peter Gollwitzer shows that forming specific "if-then" plans dramatically reduces goal abandonment and mind-wandering. Before each focus block, write: "If I notice my attention drifting to [specific distraction], then I will [specific return action]." For example: "If I notice myself thinking about my messages, I will take a breath and write down where I was in the task." The specificity is what makes it work.',
        'Attentional Anchoring During Reading or Learning: When processing complex material, actively combat mind-wandering with a structured annotation practice: every paragraph, ask "what was the one key point here?" and write it in the margin or a separate note. This demands active attentional engagement and gives your focus a concrete target rather than leaving it to drift. It also produces a review document as a byproduct.',
        'Schedule Distraction, Don\'t Fight It: Research on attention management suggests that trying to suppress distracting thoughts actually increases their intrusion (the "white bear" effect). Instead, schedule distraction. Designate two 15-minute periods per day as your "inbox time" — this is when you check messages, respond to notifications, and handle interruptions. Knowing distraction is coming later makes it easier to defer it now.',
      ],
    },
    high: {
      title: 'Deep Focus — A Rare Advantage',
      headline:
        'Your attention score places you in a high-performing minority. Sustained, selective attention is increasingly rare and increasingly valuable — it is the prerequisite for all deep work. The risk at this level is over-application: directing your focus capacity at shallow tasks, or failing to protect it from the environmental forces that erode it.',
      tips: [
        'Protect Your Attention as a Strategic Resource: Your ability to achieve deep focus is a competitive advantage worth protecting deliberately. Audit your current environment for attention-eroding factors: how many meetings interrupt your peak hours? How often is your focus genuinely uninterrupted for 90+ minutes? Most high-attention individuals discover their calendar has been colonised by shallow work. Redesign it around your focus capacity.',
        'Apply Deep Attention to High-Leverage Learning: Your attentional capacity allows you to engage with dense, difficult material that most people cannot sustain long enough to master. Deliberately direct this toward the hardest problems in your domain — primary source material, foundational textbooks, complex primary research. The compound return on learning things deeply, rather than skimming, is disproportionately large over a career.',
        'Use Single-Tasking as a Performance Mode: While others multitask to manage complexity, your high focus capacity makes single-tasking your performance superpower. When working on complex problems, close all parallel workstreams and commit completely to one objective for a full session. The depth of thinking available in a focused 90-minute session typically exceeds what three fragmented sessions produce.',
        'Cultivate Metacognitive Awareness of Flow State Entry: At your attentional level, you are capable of achieving flow states — periods of complete absorption where time distorts and performance peaks. Learn your personal flow triggers: what conditions (location, time of day, type of task, prior warm-up) reliably produce them? Document and systematically recreate these conditions, and schedule your most important work to coincide with your flow window.',
        'Guard Against Attentional Depletion from Shallow Work: High attentional capacity does not mean infinite capacity. Email management, meetings, and reactive communication are disproportionately depleting for people who focus deeply — the constant switching degrades the ability to return to deep work. Batch all shallow work into designated time blocks, and never intersperse it within a deep work session.',
      ],
    },
  },

  MEMORY: {
    critical: {
      title: 'Memory and Recall Needs Support',
      headline:
        'Your memory score suggests significant difficulty encoding and retrieving information under assessment conditions. Working memory and recall performance are highly sensitive to acute factors — stress, poor sleep, dehydration, and anxiety can each reduce memory scores by 20–40% independently. Rule these out before treating this as a baseline trait. If the profile persists across multiple sessions, the strategies below target both the encoding and retrieval systems directly.',
      tips: [
        'Spaced Repetition as Your Memory Infrastructure: The single most effective evidence-based memory technique is spaced repetition — reviewing material at increasing intervals timed to just before the point of forgetting. Anki is the gold-standard free tool. Convert any important information (vocabulary, concepts, facts, processes) into Anki flashcards and commit to 15 minutes of daily review. Research shows spaced repetition produces retention rates 2–5× higher than rereading over a 6-month period.',
        'Elaborative Encoding to Deepen Memory Traces: Information encoded shallowly (rereading, passive listening) is poorly retained. Elaborative encoding — connecting new information to existing knowledge through explanation — produces dramatically stronger memory traces. After learning anything important, immediately write a brief explanation of it in your own words, without referring to the source. This "retrieval practice" during encoding is one of the most robustly replicated findings in memory research.',
        'Chunking to Overcome Working Memory Limits: Working memory can hold approximately 4 ± 1 independent items simultaneously. The way to circumvent this limit is chunking — grouping individual items into meaningful units. When memorising a sequence, identify patterns and group by structure rather than processing each element separately. With practice, each chunk takes one "slot" in working memory regardless of how many elements it contains.',
        'Sleep as Active Memory Consolidation: Memory consolidation — the process by which new experiences become stable long-term memories — happens primarily during sleep, particularly during slow-wave and REM stages. Studying just before sleep and getting a full night (7–9 hours) immediately after learning produces significantly better retention than equivalent study followed by an active day. If you have something important to learn, evening study followed by sleep is not procrastination — it\'s neuroscientifically optimal timing.',
        'The Memory Palace for Complex Information: The Method of Loci (memory palace) is the most powerful mnemonic technique known, used by competitive memory champions to memorise thousands of items. Pick a familiar physical route (your home, your commute) and mentally place vivid, exaggerated images representing each piece of information at specific locations along the route. To recall, mentally walk the route. The technique exploits the hippocampus\'s spatial memory system, which is substantially stronger than verbal memory in most people.',
      ],
    },
    low: {
      title: 'Strengthening Memory Consolidation',
      headline:
        'Your memory is in a functional but improvable range — you encode and retrieve information adequately, but with more effort and less durability than your cognitive profile warrants. The most common cause is encoding strategy: most people use passive, shallow techniques (rereading, highlighting) that create weak memory traces. Switching to active encoding methods produces large improvements quickly.',
      tips: [
        'Replace Rereading with Retrieval Practice: Rereading material creates a familiarity feeling that is often mistaken for learning, but produces surprisingly poor retention. Retrieval practice — actively recalling information without looking at it — is significantly more effective at the same time investment. After reading a section, close the material and write down everything you remember. The effort of retrieval itself strengthens the memory trace.',
        'Use the Feynman Technique for Complex Material: After studying any concept, attempt to explain it to an imaginary 12-year-old using no jargon. Where your explanation breaks down or becomes unclear, that identifies exactly where your understanding — and therefore your memory encoding — has gaps. Return to the source material specifically for those gaps, then explain again. This technique produces both deeper understanding and more durable memory than conventional study.',
        'Interleaving Practice Across Topics: Most people block their study — spending one session entirely on topic A, then entirely on topic B. Research consistently shows that interleaving (alternating between topics A, B, and C within a single session) produces better long-term retention, even though it feels harder and less productive in the moment. The difficulty is the mechanism — it forces your memory system to work harder, which strengthens the traces.',
        'Create Deliberate Associations for New Information: Memory is fundamentally associative — new information is retained better when it connects meaningfully to existing knowledge. When learning something new, explicitly ask: "What do I already know that this connects to? What does this remind me of? How is this similar to or different from something familiar?" The more connections you create at encoding, the more retrieval routes you have when you need the information later.',
        'Physical Exercise Around Learning Sessions: Aerobic exercise elevates BDNF (brain-derived neurotrophic factor), which directly promotes hippocampal neurogenesis and memory consolidation. Research shows a 20-minute aerobic workout before or immediately after a learning session improves retention of that material by a measurable margin. Even a brisk walk counts — the key is elevated heart rate for at least 15–20 minutes.',
      ],
    },
    high: {
      title: 'Exceptional Memory — Use It Strategically',
      headline:
        'Your memory performance is genuinely strong — you encode and retrieve information with efficiency that represents a real cognitive advantage. The highest leverage at this level is not training memory harder, but deploying it strategically and protecting it from the factors that degrade even high-performing memory systems.',
      tips: [
        'Direct Your Memory Toward High-Compound Learning: Your memory capacity creates a learning flywheel — each new thing you learn creates more hooks for future information to attach to, accelerating retention over time. Maximise this by focusing on foundational, highly connective knowledge: mathematics, core scientific principles, history, philosophy, and the deep structure of your professional domain. This knowledge compounds in usefulness in a way that surface-level facts do not.',
        'Build a Personal Knowledge System: High memory capacity combined with a systematic external knowledge system (a "second brain") is an extraordinary combination. Tools like Obsidian, Notion, or Roam Research let you capture, connect, and retrieve information you\'ve encountered. The goal is not to offload your memory — it\'s to extend it, capturing the long tail of useful information that even strong memories don\'t retain indefinitely.',
        'Teach and Explain as Memory Maintenance: Teaching is the highest-fidelity test and reinforcement of memory. Find regular opportunities to explain your knowledge domains to others — colleagues, students, in writing. Each explanation identifies any gaps that have formed in your memory and reinforces the material that remains. People who regularly teach retain their domain knowledge dramatically better over long periods.',
        'Protect Against Interference Effects: Strong memories are still vulnerable to interference — when similar material is learned in rapid succession, the memories compete and the newer one can partially overwrite the older one (retroactive interference). After learning something important, avoid immediately processing similar material. Give the new memory a consolidation window of at least 30–60 minutes before loading adjacent content.',
        'Use Your Memory Advantage to Master Complexity: Complex systems — legal frameworks, codebases, scientific bodies of knowledge, multi-variable business models — require holding more interrelated facts in memory than most people can manage. Your memory capacity gives you access to cognitive territory that is cognitively unavailable to others. Deliberately take on the most complex problems in your domain, where your advantage is most disproportionate.',
      ],
    },
  },

  FLEXIBILITY: {
    critical: {
      title: 'Cognitive Flexibility Needs Development',
      headline:
        'Your flexibility score indicates significant difficulty switching between mental sets, inhibiting automatic responses, and adapting to changing rules. This is one of the executive functions most sensitive to stress and anxiety — if you were anxious during the assessment, this score may underrepresent your actual capacity. It is also, importantly, one of the most trainable executive functions with specific and targeted practice.',
      tips: [
        'Task-Switching Training with Deliberate Practice: Cognitive flexibility is directly trainable. Spend 10 minutes daily on dual n-back training (available free at Brain Workshop or Dual N-Back app) — this task requires continuously switching attention between auditory and visual streams, which directly exercises the mental flexibility circuits. Research by Jaeggi et al. showed measurable working memory and flexibility improvements after 20 days of consistent practice.',
        'Deliberate Exposure to Cognitive Discomfort: Cognitive inflexibility is partly a habit of avoidance — the discomfort of uncertainty and rule-change triggers an automatic preference for the familiar. Build a deliberate practice of seeking mild cognitive discomfort: take a different route to work each day, use your non-dominant hand for routine tasks, attempt to solve familiar problems using an unfamiliar method. These micro-exposures habituate your system to set-shifting.',
        'Mindfulness Training as a Flexibility Tool: A robust body of research (including work by Yi-Yuan Tang and Richard Davidson) shows that mindfulness meditation training — specifically the practice of observing thoughts without attachment — directly improves cognitive flexibility and task-switching performance. Start with 10 minutes daily of basic breath-focus meditation. The mechanism is the training of attentional control and reduction of cognitive rigidity caused by rumination.',
        'Reframe Mistakes as Information, Not Failure: Cognitive flexibility is inhibited by a high cost attached to errors — if switching away from your current approach feels like admitting failure, you\'ll resist switching even when the evidence demands it. Practise explicitly labelling errors as "data points" in a written reflection. The goal is to reduce the affective charge of being wrong, which directly reduces the cognitive resistance to updating your approach.',
        'Structured Perspective-Taking Exercises: Flexibility includes the ability to hold multiple interpretations of a situation simultaneously. Practise this deliberately: when facing any decision or disagreement, write out the strongest version of the opposing position before writing your own view. This "steelmanning" exercise trains the mental flexibility to inhabit a different cognitive frame — a skill that transfers broadly.',
      ],
    },
    low: {
      title: 'Building Adaptive Thinking',
      headline:
        'Your flexibility is in a functional range but switching between mental contexts costs you more time and effort than it should. This commonly shows up as difficulty pivoting when plans change, slow adaptation to new environments, or a tendency to persist with an approach that isn\'t working. The strategies below target the specific mechanisms of mental set-shifting.',
      tips: [
        'Practise Planned Variability in Routine Tasks: Your brain becomes more efficient at mental switching when switching is normalised rather than exceptional. Deliberately introduce planned variation into your daily routines: alternate between two different study methods, vary the order you complete morning tasks, change your work location twice per week. The goal is to make "things are different" a comfortable default state rather than an alarm signal.',
        'Use Transition Rituals to Lower Context-Switching Cost: The high cost of task-switching is partly due to "attention residue" — the previous task continues to occupy mental resources. A brief, fixed transition ritual can clear this residue. When switching tasks, spend 60 seconds: write a one-sentence summary of where you are in the current task, physically close everything related to it, take three slow breaths, then open the next task. The ritual signals a genuine context boundary to your cognitive system.',
        'The "Yes, And" Practice from Improvisation: Improv theatre trains cognitive flexibility directly — the core rule is to accept what your scene partner offers and build on it, never blocking or denying. Applying this mentally: when faced with an unexpected change or an opposing idea, your first response should be to find what is workable about it before evaluating objections. This "yes, and" habit rewires the default from resistance to integration.',
        'Set-Shifting Through Competitive Games: Chess, Go, competitive card games like Bridge, and real-time strategy video games all require continuous re-evaluation of plans as the situation changes — they are training tools for cognitive flexibility. Dedicate 20–30 minutes several times per week to a game that punishes rigid thinking and rewards adaptation. The transfer to real-world flexibility is well-documented in the cognitive science literature.',
        'Write Multiple Solutions Before Committing: When solving problems, cognitive inflexibility manifests as early commitment to the first viable solution. Force a rule: generate at least three distinct solutions to any significant problem before evaluating any of them. The act of generating alternatives exercises the set-shifting mechanism and frequently surfaces a better solution than the first one your mind reached.',
      ],
    },
    high: {
      title: 'Adaptive Thinking — A Competitive Advantage',
      headline:
        'Your flexibility score reflects a genuinely adaptive mind — you shift between mental sets efficiently, inhibit automatic responses when needed, and update your approach as conditions change. This is one of the rarest and most practically valuable cognitive traits in complex, fast-changing environments. The strategies below help you deploy it deliberately.',
      tips: [
        'Seek Environments That Reward Adaptation: Your flexibility advantage is most disproportionate in complex, dynamic environments where conditions change faster than rigid systems can adapt — startups, research, consulting, product development, creative fields, leadership in ambiguous situations. Conversely, stable, procedural environments underutilise this capacity and may feel draining. Align your work domains to context types where adaptability is the primary competitive factor.',
        'Become the Team\'s Perspective Integrator: In group contexts, flexible thinkers are uniquely positioned to hold and integrate multiple competing viewpoints simultaneously — a rare capability that makes them invaluable in strategy, conflict resolution, and synthesis work. Actively take on roles that require mediating between different positions, translating between different thinking styles, or finding the integration that others can\'t see.',
        'Apply Your Flexibility to Metacognition: Highly flexible thinkers can apply their adaptability to their own thinking — they can step back, observe their current cognitive approach, and switch to a more appropriate one. Develop this explicitly: at the start of complex tasks, consciously select the right mode of thinking (analytical, creative, evaluative, divergent) rather than defaulting to your most comfortable mode. This metacognitive flexibility multiplies your effectiveness across all cognitive domains.',
        'Balance Flexibility with Deliberate Commitment: High flexibility can become a liability when it prevents sustained commitment to a plan — the ability to see multiple viable alternatives makes it harder to commit fully to one. Build a deliberate "commitment phase" into your decision-making: after generating options flexibly, explicitly close the option-generation process and commit to a course of action for a defined period before re-evaluating.',
        'Use Flexibility for Creative Synthesis: The highest expression of cognitive flexibility is the ability to connect ideas across distant domains — to see how a principle from biology applies to economics, or how a problem in your field was solved in a completely different field. Cultivate a broad reading practice across multiple disciplines and practise explicitly asking: "What does this have in common with something I know from a different domain?" The connections you find are innovations.',
      ],
    },
  },
};

export const CLUSTER_DETAILS: Record<number, { title: string; description: string; profile: string; steps: string[] }> = {
  [ClusterLabel.PRECISION_ARCHITECT]: {
    title: 'The Precision Architect',
    description:
      'Your cognitive profile prioritises accuracy over speed — you process information thoroughly before committing to an answer, and your error rate is low as a result. This reflects a systematic, quality-focused information processing style.',
    profile:
      'Precision Architects tend to excel in domains where correctness is non-negotiable: engineering, scientific research, law, financial analysis, medicine, and programming. Your profile shows high reliability under sustained cognitive load and strong capacity for detecting errors that faster processors miss. The tradeoff is processing speed — you take longer than average to complete tasks, which can create pressure in time-limited contexts.',
    steps: [
      'Embrace Timeboxing to Counter Perfectionism: Your accuracy orientation can become perfectionism — spending disproportionate time on diminishing-return polish. Implement strict timeboxes for tasks: decide in advance how much time is warranted, set a timer, and commit to shipping at the bell. Done well and on time consistently outperforms perfect delivered late. The skill you\'re building is calibrating "good enough" appropriately.',
      'Build Speed Checkpoints Into Your Workflow: Introduce deliberate speed drills into your regular practice — not to make you permanently faster, but to expand your comfort zone. Set a timer for 50% of your normal task duration and attempt to produce a draft output by then. This "rough draft" habit, followed by your natural precision review phase, produces better overall throughput than a single slow pass.',
      'Use Your Accuracy for the Highest-Stakes Decisions: Your precision is a finite resource — deploy it strategically. Identify the decisions and outputs in your work where errors have high consequences (these deserve your full attention and time). For lower-stakes tasks, practise deliberately accepting a lower accuracy threshold. Not everything warrants your maximum precision, and recognising this is itself a high-value skill.',
      'Develop a Structured Review System: Your strength is checking work, but unstructured checking is inefficient. Build a fixed-format review checklist for the types of outputs you produce most — the same items, in the same order, every time. A structured checklist catches more errors than an ad hoc scan and takes less mental energy, which lets you do more thorough checking in less time.',
      'Cultivate Toleranc for Ambiguity in Early Stages: Precision thinkers are often uncomfortable with the necessarily messy early stages of complex projects — where the right approach is not yet clear and rough exploration is required. Practise explicitly labelling project phases: "this is the exploration phase — perfection is not appropriate yet." Giving yourself permission to be imprecise temporarily reduces the anxiety that otherwise slows down generative thinking.',
    ],
  },

  [ClusterLabel.RAPID_FIRE_SPRINTER]: {
    title: 'The Rapid-Fire Sprinter',
    description:
      'Your cognitive profile shows exceptional processing speed — you take in and respond to information faster than most. Your brain is optimised for throughput: high volume, fast turnaround, and quick pattern recognition. The cost of this speed is accuracy, which runs below your potential on tasks that reward thoroughness.',
    profile:
      'Rapid-Fire Sprinters excel in high-velocity environments: trading, journalism, emergency medicine, competitive debate, real-time product decisions, and any domain where the ability to process large volumes of information quickly is the primary advantage. Your challenge is the flip side — environments that require sustained, careful accuracy often feel slow and frustrating, and the temptation to rush is constant.',
    steps: [
      'Implement a Mandatory Accuracy Pass: Your speed means first-pass output is fast but error-prone. Build a non-negotiable second pass into your workflow for anything that matters — a fixed period (10–15 minutes for most documents) where you read specifically for errors rather than content. Crucially, do this after a break, not immediately after completing — distance from your own work is required to actually see what\'s there rather than what you intended.',
      'Use Structured Checklists to Catch Speed-Induced Errors: Fast processors tend to skip steps they\'ve technically completed mentally before executing them physically. A written task checklist — not a mental one — forces physical confirmation of each step. This is the same reason aviation and surgery use checklists despite expert practitioners: the checklist prevents the "I\'ll do that" → "I thought I did that" failure mode that speed creates.',
      'Adopt the "Slow is Smooth, Smooth is Fast" Principle: For complex, high-stakes tasks, deliberately slowing your first pass produces fewer errors that require expensive correction later. Before starting any high-stakes task, spend 5 minutes explicitly planning the approach. The friction of planning feels slow but reduces total cycle time significantly by eliminating the rework your current speed is producing.',
      'Direct Your Speed at the Bottlenecks: Identify where speed is genuinely the binding constraint in your workflow — the stages where going faster produces real value. Then identify the stages where speed is actively counterproductive (review, communication, relationship management). Allocate your speed deliberately rather than applying it uniformly, and practise deliberately downshifting for the stages that warrant it.',
      'Build in Deliberate Reflection Time: Fast processors are often action-biased — the preference for moving to the next thing over consolidating what was just learned. Schedule a 10-minute "after action review" at the end of each significant work session: what worked, what didn\'t, what would you do differently. This habit converts high-volume experience into compounding learning, which is the mechanism by which speed practitioners become expert practitioners.',
    ],
  },

  [ClusterLabel.BALANCED_SCHOLAR]: {
    title: 'The Balanced Scholar',
    description:
      'Your cognitive profile shows consistent performance across all dimensions — speed, accuracy, memory, attention, and reasoning are all above average without dramatic peaks or valleys. This represents the rarest and most versatile cognitive profile: you adapt effectively to different task demands and cognitive modes.',
    profile:
      'Balanced Scholars are exceptional generalists — you perform competently across a wider range of cognitive demands than specialists, and you\'re able to modulate your approach to fit the task. The challenge is that balanced profiles can underperform specialists in any single dimension when competing directly in their speciality. Your advantage compounds in complex, multi-domain roles where multiple cognitive skills must be deployed simultaneously or in sequence.',
    steps: [
      'Identify and Develop Your Asymmetric Edge: Balanced profiles contain hidden asymmetries — areas that, while all above average, have relative strengths worth amplifying. Look at your individual dimension scores and identify your highest two. Consider deliberately developing these into specialist-level capability, which would give you the generalist\'s breadth plus one or two areas of genuine depth — the "T-shaped" profile that is most valuable in complex organisations.',
      'Take On Multi-Domain Integration Problems: Your balanced profile makes you unusually capable at problems that span cognitive domains — strategy work, system design, research synthesis, product management, and leadership all require the simultaneous application of speed, accuracy, memory, and reasoning. Seek out roles and projects that reward this integration rather than pure depth in one dimension.',
      'Use Your Balance to Build Collaborative Credibility: In team settings, balanced processors often build unusual cross-functional trust — they can speak credibly to the fast thinkers about speed, and to the careful thinkers about accuracy. Use this deliberately: position yourself as an integrator in group contexts, translating between different cognitive styles and finding the synthesis that specialists on either extreme cannot reach.',
      'Avoid the Competence Trap: The risk of balanced high performance is that you\'re competent at everything — meaning you get assigned to everything, fragmenting your focus across too many demands. Deliberately choose where to apply your capacity. A balanced cognitive profile deployed against a focused set of high-leverage problems outperforms the same profile scattered across a hundred small ones.',
      'Push Into Deliberate Mastery in Your Priority Domain: "Good at everything" is rare and valuable, but mastery is exceptional and irreplaceable. Identify the single domain where deep expertise would create the most value in your life and career. Commit a minimum of 1,000 hours over the next two years to deliberate, structured practice in that domain. Your balanced foundation means mastery will come faster than for single-dimension specialists.',
    ],
  },

  [ClusterLabel.CHAOTIC_GENIUS]: {
    title: 'The Chaotic Genius',
    description:
      'Your cognitive profile shows extraordinary peaks — moments of very high performance — alongside high variability. You\'re capable of exceptional reasoning and rapid pattern recognition, but your performance fluctuates significantly based on engagement level, environmental conditions, and cognitive load.',
    profile:
      'The Chaotic Genius profile is associated with creative and innovative thinking, divergent problem-solving, and the ability to generate novel connections between distant ideas. The variability is not randomness — it reflects a high-sensitivity cognitive system that performs brilliantly under optimal conditions and struggles under suboptimal ones. Managing your conditions is the primary performance lever.',
    steps: [
      'Map and Protect Your Optimal Performance Conditions: Your variability is environment-sensitive — performance shifts dramatically based on conditions. Spend two weeks documenting the conditions under each high-performance session: time of day, environment, sleep quality, prior activities, emotional state, task type, level of interest. You\'ll identify a clear pattern. Design your work life to replicate these conditions for your most important work.',
      'Channel High-Arousal States into Creative Work: Your profile suggests you have access to high-arousal states where divergent thinking is exceptionally rapid. Learn to recognise the onset of these states and route high-creativity tasks (brainstorming, writing first drafts, ideation, design) to coincide with them. Conversely, route repetitive and administrative tasks to your lower-energy periods.',
      'Build Stabilising Structures for Execution: Creative and divergent thinkers often struggle with the execution phase — the disciplined, methodical work of converting ideas into finished products. Counter this with external structure: work with an accountability partner, use a project management system with visible deadlines, or adopt a "ships on Friday" commitment for whatever you\'re working on. The constraint forces completion of the ideas your creativity generates.',
      'Develop a Personal Energy Management System: High-variability profiles are often high-sensitivity profiles — affected more than average by diet, sleep disruption, social overload, and stress. Systematic energy management (consistent sleep schedule, regular exercise, strategic nutrition, deliberate recovery time) reduces the downside variance dramatically. Your floor rises when your physiological baseline is stable.',
      'Use Constraints as Creative Fuel: Paradoxically, the Chaotic Genius profile often performs best under specific constraints — a tight deadline, a fixed format, a challenging brief. Without constraints, the field of possibilities is too large and the brain struggles to initiate. Deliberately impose constraints on your creative work: a 2-hour window, a single page limit, one tool only. The constraint channels the energy and dramatically improves completion rate.',
    ],
  },

  [ClusterLabel.DELIBERATE_ANALYST]: {
    title: 'The Deliberate Analyst',
    description:
      'Your cognitive profile centres on reasoning — you process problems deeply, evaluate evidence carefully, and produce high-quality logical conclusions. Your processing is methodical rather than reactive, and you prioritise understanding over speed.',
    profile:
      'Deliberate Analysts excel in domains where reasoning quality is the primary value driver: research, strategy, policy analysis, investment, philosophy, and any field where decisions have long time horizons and high stakes. Your profile shows a bias toward thoroughness and a low error rate on complex reasoning tasks. The tradeoff is speed — you take significantly longer than average to arrive at conclusions, and thrive in environments that reward this.',
    steps: [
      'Develop Comfort with Rapid, Lower-Stakes Decisions: Your reasoning strength can become a liability when applied uniformly — spending high-quality analytical time on low-stakes decisions is a poor allocation. Develop a personal "decision triage" framework: categorise decisions by reversibility and stakes, and commit to rapid (sub-5-minute) decisions on anything that is low-stakes and reversible. Reserve your full analytical process for the decisions that warrant it.',
      'Practise Communicating Reasoning at Multiple Levels of Detail: Deliberate Analysts often have well-developed reasoning that is poorly communicated — the depth of thought that went into a conclusion isn\'t visible to others who see only the output. Develop the skill of calibrating explanation depth to audience: lead with the conclusion, offer one sentence of key reasoning, then make the full analysis available on request. This structure makes your analytical capability more legible to others.',
      'Build a Personal Decision Journal: Your reasoning capacity compounds when applied to a body of tracked decisions over time. Keep a decision journal: for every significant decision, record the context, your reasoning process, the option you chose, and your prediction of the outcome. Review quarterly. This practice reveals systematic biases in your reasoning (which we all have), allows you to update your models, and converts past decisions into future analytical calibration.',
      'Seek Feedback Loops for Your Conclusions: Deep analytical thinking without feedback loops can become disconnected from ground truth. Deliberately seek rapid feedback for your conclusions wherever possible — publish your predictions, share your analysis before the outcome is known, or seek out colleagues who will challenge your reasoning rather than defer to it. The goal is calibration: understanding where your analytical model is accurate and where it needs updating.',
      'Apply Your Reasoning to Compounding Problems: The highest return on a strong reasoning capability is applying it to problems where the conclusion compounds in value over time — investment theses, strategic decisions, career choices, and systems design. Single-application reasoning (solving a one-off problem) underutilises your capability. Identify the 2–3 most important long-horizon problems in your domain and direct your deepest analytical attention there consistently.',
    ],
  },

  [ClusterLabel.FOCUSED_LATENCY]: {
    title: 'The Focused Specialist',
    description:
      'Your cognitive profile shows high sustained attention and accuracy, with slower initial reaction times. You require more time to engage with a task than average, but once engaged, your performance is reliable, consistent, and thorough.',
    profile:
      'Focused Specialists excel in deep, sustained work that rewards concentration over responsiveness: academic research, software development, creative work, complex writing, and detailed craft. Your slow activation is not a deficit — it reflects a high engagement threshold that, once crossed, produces exceptional sustained performance. Your challenge is in environments that require rapid context-switching or fast initial response times.',
    steps: [
      'Protect Your Activation Time as Sacred: You require a meaningful warm-up period before reaching full cognitive engagement. Protect the first 30–45 minutes of any focus session from interruptions — this is your activation phase, not wasted time. Treat attempts to interrupt this phase the same way a surgeon would treat someone walking into a sterile field. Communicate this need to colleagues explicitly.',
      'Design Long-Session Work Blocks: Your cognitive profile is optimised for sessions of 90–180 minutes of sustained work, not frequent short bursts. Negotiate your environment accordingly: block 3-hour chunks in your calendar, batch all meetings on two days per week, and establish clear "deep work" signals (closed door, status indicator, scheduled availability windows) that preserve your long-session capacity.',
      'Use Consistent Pre-Work Rituals to Speed Activation: Your slow activation can be partially countered with a consistent warm-up ritual that signals your brain to prepare for deep engagement. Design a fixed 15-minute pre-work sequence: same music or ambient sound, same workspace configuration, review of yesterday\'s notes, and a brief written statement of today\'s session objective. Consistency is what makes the ritual work — it becomes a Pavlovian trigger for the focus state.',
      'Track Output Per Session, Not Hours Worked: Focused Specialists often underestimate their productivity because they measure time rather than output. Shift to measuring deliverables: words written, problems solved, features completed, analyses produced. This metric captures the high value your deep focus sessions produce and makes your efficiency legible — both to yourself and to others who might mistakenly interpret your pace as slowness.',
      'Build Strategic Speed Capacity for High-Stakes Moments: Your strength is depth, not breadth — but high-performance careers occasionally require responding rapidly and accurately under time pressure. Build some speed capacity deliberately through targeted practice: spend 20 minutes twice per week on timed cognitive exercises (reaction tasks, speed reading, rapid summarisation). The goal is not to change your processing style, but to expand the range of speeds you can operate at when genuinely needed.',
    ],
  },

  [ClusterLabel.RAM_LIMIT_PROCESSOR]: {
    title: 'The Sprint Processor',
    description:
      'Your cognitive profile shows high speed and accuracy for short bursts, with performance declining under sustained load or when multiple information streams must be held simultaneously. You\'re optimised for rapid processing of focused tasks rather than extended multi-variable analysis.',
    profile:
      'Sprint Processors excel in task-focused, high-velocity environments where individual units of work are discrete and manageable: sprint-based software development, customer support, front-line decision-making, and operational roles where clear task boundaries exist. Your challenge is in complex projects requiring the simultaneous tracking of many interdependencies, or extended sessions where working memory demands accumulate.',
    steps: [
      'Externalise Working Memory Aggressively: Your working memory capacity is your primary performance constraint. The solution is systematic externalisation — move everything out of your head and into a trusted external system. Use a physical task board or digital kanban (Trello, Linear, Notion) to track all active work items. Use a notepad during meetings to capture every decision and next action immediately. The goal is to reserve your internal working memory for the task at hand only.',
      'Design Your Work in Small, Closed Units: Your profile performs best when tasks are discrete and bounded. Break all projects into the smallest possible complete units — units that can be started and finished in a single session, producing a clear output. The psychological and cognitive benefit of completing a unit (clearing it from active working memory) is disproportionately large for your profile. Accumulating incomplete tasks creates working memory load that degrades performance.',
      'Use Structured Templates to Reduce Cognitive Overhead: For recurring task types — weekly reports, design documents, code reviews, meeting summaries — build and use fixed templates. Templates remove the cognitive load of deciding structure and format, freeing working memory for the actual content. Over time, this creates a library of scaffolding that makes your output both faster and more consistent.',
      'Implement Regular Working Memory Clearance: During long work sessions, your working memory fills up with accumulated context, incomplete items, and background processing. Schedule a deliberate 5-minute "brain dump" every 90 minutes: write down every open loop currently occupying mental space (unfinished items, nagging thoughts, decisions pending). This clears the RAM and measurably improves performance in the subsequent session.',
      'Leverage Your Sprint Speed Strategically: Your high-speed short-burst performance is a genuine asset in time-critical contexts — rapid prototyping, fast turnaround on bounded requests, and high-volume repetitive processing. Seek out roles and responsibilities that contain a high proportion of these bounded-sprint tasks, and partner with or delegate to profiles who are better at sustained multi-variable tracking for the complex dependency management that doesn\'t play to your strengths.',
    ],
  },

  [ClusterLabel.ADAPTIVE_GENERALIST]: {
    title: 'The Adaptive Generalist',
    description:
      'Your cognitive profile shows consistent, competent performance across all measured dimensions without dramatic peaks or valleys. You adapt readily to different types of cognitive demand and perform reliably across diverse task types.',
    profile:
      'Adaptive Generalists are cognitive chameleons — you modulate your approach effectively to match task demands and maintain consistent performance across varied contexts. This profile is particularly valuable in roles that require rapid context-switching, cross-functional collaboration, or managing diverse responsibilities simultaneously. Your development opportunity is to identify the highest-leverage cognitive domains and build from competence toward genuine depth.',
    steps: [
      'Choose a Primary Domain for Deep Specialisation: Consistent competence across all domains is rare and valuable, but it becomes most powerful when combined with genuine depth in one area. The T-shaped skill profile — broad capability plus one area of mastery — is the most valued configuration in complex organisations. Identify the domain where deep expertise would create the most leverage for your goals and commit to a 12-month deliberate development programme in that area.',
      'Use Your Adaptability as a Learning Accelerant: Your profile means you can engage productively with almost any new domain without significant ramp-up friction. Use this deliberately for accelerated learning: spend 6-month rotations in adjacent domains to your primary expertise, accumulating a breadth of practical knowledge that most specialists never develop. Each rotation adds new associative hooks that make future learning in any domain faster.',
      'Develop Meta-Level Skills That Compound Across Domains: Your generalist profile makes you unusually suited for meta-skills — abilities that improve performance across all domains rather than within one. Prioritise: clear written communication, structured problem-framing, systems thinking, data literacy, and the ability to learn new tools quickly. These compound in value as you apply them across the diverse contexts your profile suits you for.',
      'Position Yourself as a Bridge Builder: In organisations populated by specialists, Adaptive Generalists are uniquely able to translate between domains — understanding the technical language of engineering while communicating with commercial teams, or integrating insights from research into operational contexts. Deliberately take on cross-functional integration roles, project management, or internal consulting positions that leverage this bridge-building capacity.',
      'Track and Communicate Your Breadth Systematically: Generalists often struggle to articulate their value because breadth is harder to demonstrate than depth. Build a portfolio of outputs across your domains — documented projects, written analyses, solved problems — that makes your cross-domain capability legible. Quantify your contributions in each domain. This evidence base is essential for communicating the value of a profile that doesn\'t fit into standard specialist categories.',
    ],
  },

  [ClusterLabel.UNCATEGORIZED]: {
    title: 'The Distinctive Thinker',
    description:
      'Your cognitive profile doesn\'t map cleanly onto standard archetypes — your combination of scores across dimensions is genuinely unusual. This suggests a highly individualised information processing style that existing categories underrepresent.',
    profile:
      'Distinctive Thinkers often find that standard approaches to learning, working, and problem-solving are not well-calibrated for their actual cognitive architecture. The most valuable investment is developing a precise, empirical understanding of your own profile — which conditions produce your best performance, which task types align with your processing style, and which environments to seek or avoid. Self-knowledge is your primary strategic asset.',
    steps: [
      'Conduct a Systematic Self-Assessment Across Contexts: Your profile is unusual enough that generic advice may not apply. Run a deliberate 4-week experiment: track your performance quality and energy level across different task types, environments, times of day, and working conditions. Use a simple log (task type, environment, energy 1–10, output quality 1–10). The patterns that emerge are your personal cognitive fingerprint — more accurate than any assessment.',
      'Identify Your Irreducible Strengths: Within your distinctive profile, there are specific capabilities that are genuinely strong and genuinely rare. These may not be the standard "speed, accuracy, memory" dimensions — they may be more specific: a particular kind of pattern recognition, comfort with ambiguity, the ability to synthesise disparate information, or exceptional emotional intelligence in cognitively demanding situations. Name these specifically and build toward contexts where they are the primary value driver.',
      'Seek Out Rare Role Types That Fit Unusual Profiles: Standard job categories are designed for standard profiles — they may systematically undervalue what you offer. Look at roles that explicitly reward unusual combinations of capability: research translation, intellectual product development, cross-disciplinary consulting, innovation lab work, or entrepreneurship. These contexts are more tolerant of — and often actively seek — distinctive cognitive profiles.',
      'Build a Personalised Learning System: If standard learning methods (lectures, textbooks, structured courses) don\'t produce strong results for you, the issue may be method-profile mismatch rather than capacity. Experiment deliberately with different learning formats: project-based learning, peer teaching, video and audio, learning through practice, and self-directed deep dives into primary sources. Identify which formats produce genuine understanding and retention for your specific profile.',
      'Find and Study Others With Similar Profiles: One of the most valuable things a distinctive thinker can do is find peers with similar cognitive architectures — people who have developed working systems for the same pattern of strengths and challenges. Seek out communities, mentors, or colleagues whose descriptions of how they think and work resonate with your experience. Learning from someone with a similar profile is significantly more transferable than advice from a different cognitive type.',
    ],
  },
};