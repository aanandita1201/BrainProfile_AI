
import React, { useState, useEffect, useRef } from 'react';

interface VideoTaskProps {
  onComplete: (results: { correctAnswers: number; responseTime: number }) => void;
}

export const VideoTask: React.FC<VideoTaskProps> = ({ onComplete }) => {
  const [status, setStatus] = useState<'idle' | 'playing' | 'question'>('idle');
  const [round, setRound] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [totalResponseTime, setTotalResponseTime] = useState(0);
  
  const videoRef = useRef<HTMLVideoElement | null>(null);
  
  const TOTAL_ROUNDS = 2;
  const questions = [
    {
      videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
      question: 'What animal was the main character in the video?',
      options: ['Rabbit', 'Bear', 'Fox', 'Squirrel'],
      correct: 'Rabbit'
    },
    {
      videoUrl: 'https://www.w3schools.com/html/movie.mp4',
      question: 'What color was the background in the opening scene?',
      options: ['Blue', 'Green', 'Black', 'White'],
      correct: 'Blue'
    }
  ];

  const startNextRound = (currentRound: number) => {
    if (currentRound >= TOTAL_ROUNDS) {
      onComplete({ correctAnswers, responseTime: totalResponseTime });
      return;
    }

    setStatus('playing');
    if (videoRef.current) {
      videoRef.current.src = questions[currentRound].videoUrl;
      videoRef.current.play();
    }
  };

  const handleVideoEnd = () => {
    setStatus('question');
    setStartTime(Date.now());
  };

  const handleAnswer = (answer: string) => {
    const time = Date.now() - startTime;
    let newCorrect = correctAnswers;
    if (answer === questions[round].correct) {
      newCorrect = correctAnswers + 1;
      setCorrectAnswers(newCorrect);
    }
    const newTotalTime = totalResponseTime + time;
    setTotalResponseTime(newTotalTime);
    
    const nextRound = round + 1;
    setRound(nextRound);
    setStatus('idle');
    
    if (nextRound >= TOTAL_ROUNDS) {
      onComplete({ correctAnswers: newCorrect, responseTime: newTotalTime });
    } else {
      setTimeout(() => startNextRound(nextRound), 1000);
    }
  };

  return (
    <div className="flex flex-col items-center p-8 bg-white rounded-3xl shadow-xl max-w-md mx-auto animate-fadeIn">
      <div className="w-20 h-20 bg-rose-100 rounded-full flex items-center justify-center mb-6">
        <i className="fas fa-video text-3xl text-rose-600"></i>
      </div>
      
      <h3 className="text-2xl font-bold text-slate-800 mb-2">Video Reasoning</h3>
      <p className="text-slate-500 text-center mb-8">
        {status === 'playing' 
          ? "Watch the video carefully!" 
          : status === 'question' 
            ? "Answer the question based on what you saw." 
            : "Get ready for the next video."}
      </p>

      <div className="text-sm font-medium text-slate-400 mb-2">
        Round {Math.min(round + 1, TOTAL_ROUNDS)} / {TOTAL_ROUNDS}
      </div>

      <div className="w-full h-2 bg-slate-100 rounded-full mb-8 overflow-hidden">
        <div 
          className="h-full bg-rose-600 transition-all duration-500" 
          style={{ width: `${(round / TOTAL_ROUNDS) * 100}%` }}
        ></div>
      </div>

      <div className="w-full aspect-video bg-slate-900 rounded-2xl overflow-hidden mb-8 shadow-inner relative">
        <video 
          ref={videoRef}
          onEnded={handleVideoEnd}
          className={`w-full h-full object-cover ${status === 'playing' ? 'opacity-100' : 'opacity-0'}`}
          muted
        />
        
        {status === 'idle' && round === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <button 
              onClick={() => { startNextRound(0); }}
              className="px-8 py-4 bg-rose-600 text-white rounded-2xl font-bold hover:bg-rose-700 transition-all shadow-lg active:scale-95"
            >
              Start Task
            </button>
          </div>
        )}

        {status === 'question' && questions[round] && (
          <div className="absolute inset-0 bg-white/95 p-6 flex flex-col justify-center animate-fadeIn">
            <p className="text-lg font-bold text-slate-800 mb-6">{questions[round].question}</p>
            <div className="grid grid-cols-2 gap-3">
              {questions[round].options.map(opt => (
                <button 
                  key={opt}
                  onClick={() => handleAnswer(opt)}
                  className="py-3 bg-slate-50 border-2 border-slate-100 rounded-xl font-bold text-slate-700 hover:border-rose-500 hover:text-rose-600 transition-all active:scale-95"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="w-full bg-slate-50 p-4 rounded-2xl flex justify-between items-center">
        <div className="text-xs text-slate-400 uppercase font-bold">Accuracy</div>
        <div className="text-xl font-black text-rose-600">{correctAnswers} / {TOTAL_ROUNDS}</div>
      </div>
    </div>
  );
};
