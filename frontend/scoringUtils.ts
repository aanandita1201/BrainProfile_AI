
import { CognitiveFeatures } from './mlEngine';

export interface TaskResults {
  audio: { reactionTime: number; accuracy: number };
  image: { correctSelections: number; timeTaken: number };
  video: { correctAnswers: number; responseTime: number };
}

export const computeFeatureScores = (results: TaskResults): CognitiveFeatures => {
  // Normalize Audio Speed (200ms = 100, 1000ms = 0)
  const audioSpeed = Math.max(0, Math.min(100, (1 - (results.audio.reactionTime - 200) / 800) * 100));
  
  // Normalize Video Speed (1000ms = 100, 5000ms = 0)
  const videoSpeed = Math.max(0, Math.min(100, (1 - (results.video.responseTime / 2 - 1000) / 4000) * 100));
  
  // Normalize Image Speed (5000ms = 100, 20000ms = 0)
  const imageSpeed = Math.max(0, Math.min(100, (1 - (results.image.timeTaken / 3 - 5000) / 15000) * 100));

  // 1. SPEED (Average of all speed metrics)
  const speed = (audioSpeed + videoSpeed + imageSpeed) / 3;

  // 2. ACCURACY (Average of all accuracy metrics)
  const audioAcc = results.audio.accuracy;
  const imageAcc = (results.image.correctSelections / 3) * 100;
  const videoAcc = (results.video.correctAnswers / 2) * 100;
  const accuracy = (audioAcc + imageAcc + videoAcc) / 3;

  // 3. ATTENTION (Audio accuracy + Image accuracy)
  const attention = (audioAcc + imageAcc) / 2;

  // 4. MEMORY (Image accuracy)
  const memory = imageAcc;

  // 5. FLEXIBILITY (Video speed + Audio accuracy)
  const flexibility = (videoSpeed + audioAcc) / 2;

  // 6. REASONING (Video accuracy)
  const reasoning = videoAcc;

  return {
    speed: Math.round(speed),
    accuracy: Math.round(accuracy),
    attention: Math.round(attention),
    memory: Math.round(memory),
    flexibility: Math.round(flexibility),
    reasoning: Math.round(reasoning)
  };
};
