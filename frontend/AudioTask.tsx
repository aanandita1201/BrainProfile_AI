
import React, { useState, useEffect, useRef } from 'react';

interface AudioTaskProps {
  onComplete: (results: { 
    reactionTime: number; 
    accuracy: number;
    correctClicks: number;
    falseClicks: number;
    missedTargets: number;
  }) => void;
}

interface RoundResult {
  targetWord: string;
  selectedWord: string | null;
  isCorrect: boolean;
  reactionTime: number | null;
}

const WORDS = [
  "John", "Mary", "David", "Sarah", "James", 
  "Emma", "Robert", "Linda", "Michael", "Barbara", 
  "William", "Elizabeth", "Richard", "Susan", "Joseph"
];

export const AudioTask: React.FC<AudioTaskProps> = ({ onComplete }) => {
  const [currentRound, setCurrentRound] = useState(0);
  const [status, setStatus] = useState<'idle' | 'waiting' | 'speaking' | 'choosing' | 'finished'>('idle');
  const [targetWord, setTargetWord] = useState("");
  const [options, setOptions] = useState<string[]>([]);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [startTime, setStartTime] = useState(0);
  
  const TOTAL_ROUNDS = 8;
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const speak = (text: string) => {
    return new Promise<void>((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onend = () => resolve();
      window.speechSynthesis.speak(utterance);
    });
  };

  const startTask = () => {
    setCurrentRound(1);
    runRound(1);
  };

  const runRound = (roundNum: number) => {
    setStatus('waiting');
    
    // Random delay before speaking
    timerRef.current = setTimeout(async () => {
      const word = WORDS[Math.floor(Math.random() * WORDS.length)];
      setTargetWord(word);
      
      // Generate options (1 correct + 3 distractors)
      const distractors = WORDS.filter(w => w !== word)
        .sort(() => 0.5 - Math.random())
        .slice(0, 3);
      const allOptions = [word, ...distractors].sort(() => 0.5 - Math.random());
      setOptions(allOptions);

      setStatus('speaking');
      await speak(word);
      
      setStatus('choosing');
      setStartTime(Date.now());
    }, 1000 + Math.random() * 1000);
  };

  const handleSelect = (selected: string) => {
    if (status !== 'choosing') return;
    
    const endTime = Date.now();
    const reactionTime = endTime - startTime;
    const isCorrect = selected === targetWord;

    const newResult: RoundResult = {
      targetWord,
      selectedWord: selected,
      isCorrect,
      reactionTime
    };

    const updatedResults = [...results, newResult];
    setResults(updatedResults);

    if (currentRound < TOTAL_ROUNDS) {
      setCurrentRound(prev => prev + 1);
      runRound(currentRound + 1);
    } else {
      finishTask(updatedResults);
    }
  };

  const finishTask = (finalResults: RoundResult[]) => {
    setStatus('finished');
    
    const correctCount = finalResults.filter(r => r.isCorrect).length;
    const avgRT = finalResults.length > 0 
      ? finalResults.reduce((acc, curr) => acc + (curr.reactionTime || 0), 0) / finalResults.length 
      : 0;
    
    onComplete({
      reactionTime: avgRT,
      accuracy: (correctCount / TOTAL_ROUNDS) * 100,
      correctClicks: correctCount,
      falseClicks: TOTAL_ROUNDS - correctCount,
      missedTargets: 0
    });
  };

  return (
    <div className="flex flex-col items-center p-8 bg-white rounded-3xl shadow-xl max-w-md mx-auto animate-fadeIn">
      <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mb-6">
        <i className={`fas fa-volume-up text-3xl text-indigo-600 ${status === 'speaking' ? 'animate-pulse' : ''}`}></i>
      </div>
      
      <h3 className="text-2xl font-bold text-slate-800 mb-2">Auditory Word Recognition</h3>
      
      {status === 'idle' ? (
        <>
          <p className="text-slate-500 text-center mb-8">
            Listen to the word spoken and select the correct matching word from the options below.
          </p>
          <button 
            onClick={startTask}
            className="px-12 py-5 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 transition-all shadow-xl active:scale-95"
          >
            Start Task
          </button>
        </>
      ) : status === 'finished' ? (
        <div className="text-center">
          <p className="text-emerald-600 font-bold text-xl mb-4">Task Complete!</p>
          <p className="text-slate-500">Processing results...</p>
        </div>
      ) : (
        <>
          <div className="text-sm font-medium text-slate-400 mb-2">
            Round {currentRound} of {TOTAL_ROUNDS}
          </div>
          
          <div className="w-full h-2 bg-slate-100 rounded-full mb-8 overflow-hidden">
            <div 
              className="h-full bg-indigo-600 transition-all duration-500" 
              style={{ width: `${(currentRound / TOTAL_ROUNDS) * 100}%` }}
            ></div>
          </div>

          <div className="mb-8 text-center h-12 flex items-center justify-center">
            {status === 'waiting' && <p className="text-slate-400 italic">Get ready...</p>}
            {status === 'speaking' && <p className="text-indigo-600 font-bold text-lg animate-pulse">Listening...</p>}
            {status === 'choosing' && <p className="text-slate-600 font-medium">Which word did you hear?</p>}
          </div>

          <div className="grid grid-cols-2 gap-4 w-full">
            {options.map((option, idx) => (
              <button
                key={idx}
                onClick={() => handleSelect(option)}
                disabled={status !== 'choosing'}
                className={`py-4 px-2 rounded-xl font-bold text-lg transition-all border-2 ${
                  status === 'choosing'
                    ? 'border-indigo-100 hover:border-indigo-500 hover:bg-indigo-50 text-slate-700'
                    : 'border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed'
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          <div className="mt-8 flex justify-between w-full text-xs font-bold uppercase tracking-wider text-slate-400">
            <span>Accuracy: {Math.round((results.filter(r => r.isCorrect).length / Math.max(1, results.length)) * 100)}%</span>
            <span>Rounds: {results.length} / {TOTAL_ROUNDS}</span>
          </div>
        </>
      )}
    </div>
  );
};
