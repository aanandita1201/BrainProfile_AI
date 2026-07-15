/**
 * mlEngine.ts
 *
 * All ML logic now lives in the Flask backend (app.py).
 * This file is purely a typed API client — it sends scores to the backend
 * and returns whatever the backend decides.
 *
 * Removed:
 *   - KMeansClustering class (moved to backend)
 *   - fallbackSupportLogic (moved to backend)
 *   - All rule-based insight logic (moved to backend)
 */

const BACKEND_URL = 'http://localhost:5000';

export interface CognitiveFeatures {
  speed:       number;
  accuracy:    number;
  attention:   number;
  memory:      number;
  flexibility: number;
  reasoning:   number;
}

export interface PredictResponse {
  performance:     string;          // "High Performance" | "Moderate Performance" | "Low Performance"
  confidence:      number;          // 0–1
  brain_type:      string;          // e.g. "PRECISION_ARCHITECT"
  insights:        string[];
  recommendations: string[];
}

/**
 * Send feature scores to the backend.
 * Returns the full prediction response including brain type and insights.
 * Throws if the backend is unreachable — callers should handle this.
 */
export const predict = async (features: CognitiveFeatures): Promise<PredictResponse> => {
  const response = await fetch(`${BACKEND_URL}/predict`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(features),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Backend error: ${response.status}`);
  }

  return response.json();
};

/**
 * Trigger model retraining from the current dataset.csv.
 * Call this from an admin button or curl after collecting ~100 real sessions.
 */
export const retrain = async (): Promise<{ message: string; classifier_accuracy: number; real_sessions: number }> => {
  const response = await fetch(`${BACKEND_URL}/retrain`, { method: 'POST' });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Retrain failed: ${response.status}`);
  }

  return response.json();
};

/**
 * Fetch dataset stats — how many real vs synthetic rows exist,
 * and whether we have enough real data to retrain.
 */
export const getStatus = async (): Promise<{
  total_rows:               number;
  real_sessions:            number;
  synthetic_rows:           number;
  models_loaded:            boolean;
  ready_to_retrain_on_real: boolean;
}> => {
  const response = await fetch(`${BACKEND_URL}/status`);

  if (!response.ok) throw new Error(`Status check failed: ${response.status}`);
  return response.json();
};