
import React, { useState, useEffect } from 'react';

interface ImageTaskProps {
  onComplete: (results: { correctSelections: number; timeTaken: number }) => void;
}

const IMAGE_TASKS = [
  {
    url: 'https://picsum.photos/id/488/800/600',
    question: 'What was the main room shown in the image?',
    options: ['Kitchen', 'Bedroom', 'Office', 'Garden'],
    correct: 'Kitchen'
  },
  {
    url: 'https://picsum.photos/id/10/800/600',
    question: 'What environment was depicted in the image?',
    options: ['Desert', 'Forest', 'Ocean', 'City'],
    correct: 'Forest'
  },
  {
    url: 'https://picsum.photos/id/20/800/600',
    question: 'Which setting was featured in this image?',
    options: ['Library', 'Gym', 'Office', 'Airport'],
    correct: 'Office'
  }
];

export const ImageTask: React.FC<ImageTaskProps> = ({ onComplete }) => {
  const [round, setRound] = useState(0);
  const [status, setStatus] = useState<'idle' | 'showing' | 'question'>('idle');
  const [startTime, setStartTime] = useState(0);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [totalTime, setTotalTime] = useState(0);

  const TOTAL_ROUNDS = IMAGE_TASKS.length;

  const startNextRound = (currentRound: number) => {
    if (currentRound >= TOTAL_ROUNDS) {
      onComplete({ correctSelections: totalCorrect, timeTaken: totalTime });
      return;
    }
    setStatus('showing');
    setTimeout(() => {
      setStatus('question');
      setStartTime(Date.now());
    }, 4000); // Show image for 4 seconds
  };

  const handleAnswer = (answer: string) => {
    const time = Date.now() - startTime;
    let newTotalCorrect = totalCorrect;
    if (answer === IMAGE_TASKS[round].correct) {
      newTotalCorrect = totalCorrect + 1;
      setTotalCorrect(newTotalCorrect);
    }
    const newTotalTime = totalTime + time;
    setTotalTime(newTotalTime);
    
    const nextRound = round + 1;
    setRound(nextRound);
    setStatus('idle');

    if (nextRound >= TOTAL_ROUNDS) {
      // Complete immediately to avoid accessing out-of-bounds index
      onComplete({ correctSelections: newTotalCorrect, timeTaken: newTotalTime });
    } else {
      setTimeout(() => startNextRound(nextRound), 1000);
    }
  };

  return (
    <div className="flex flex-col items-center p-8 bg-white rounded-3xl shadow-xl max-w-md mx-auto animate-fadeIn">
      <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-6">
        <i className="fas fa-image text-3xl text-emerald-600"></i>
      </div>
      
      <h3 className="text-2xl font-bold text-slate-800 mb-2">Visual Memory</h3>
      <p className="text-slate-500 text-center mb-8">
        {status === 'showing' ? "Memorize the details!" : status === 'question' ? "Answer the question." : "Get ready."}
      </p>

      <div className="text-sm font-medium text-slate-400 mb-2">
        Round {Math.min(round + 1, TOTAL_ROUNDS)} / {TOTAL_ROUNDS}
      </div>

      <div className="w-full h-2 bg-slate-100 rounded-full mb-8 overflow-hidden">
        <div 
          className="h-full bg-emerald-600 transition-all duration-500" 
          style={{ width: `${(round / TOTAL_ROUNDS) * 100}%` }}
        ></div>
      </div>

      {status === 'idle' && round === 0 ? (
        <button 
          onClick={() => startNextRound(0)}
          className="px-8 py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-lg active:scale-95"
        >
          Start Task
        </button>
      ) : (
        <div className="w-full aspect-video bg-slate-100 rounded-2xl overflow-hidden mb-8 relative border">
          {status === 'showing' && (
            <img 
              src={IMAGE_TASKS[round].url} 
              alt="Memory task" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          )}
          {status === 'question' && (
            <div className="p-6 flex flex-col justify-center h-full">
              <p className="font-bold text-slate-800 mb-4">{IMAGE_TASKS[round].question}</p>
              <div className="grid grid-cols-2 gap-2">
                {IMAGE_TASKS[round].options.map(opt => (
                  <button 
                    key={opt}
                    onClick={() => handleAnswer(opt)}
                    className="py-2 bg-white border-2 border-slate-100 rounded-xl font-bold text-slate-700 hover:border-emerald-500 hover:text-emerald-600 transition-all"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="w-full bg-slate-50 p-4 rounded-2xl flex justify-between items-center">
        <div className="text-xs text-slate-400 uppercase font-bold">Progress</div>
        <div className="text-xl font-black text-emerald-600">{round} / {TOTAL_ROUNDS}</div>
      </div>
    </div>
  );
};
