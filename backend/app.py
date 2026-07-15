"""
app.py — Cognitive Assessment Backend

Endpoints:
  POST /predict   — classify performance + assign brain type + save session to CSV
  POST /retrain   — retrain both models from the current dataset.csv
  GET  /status    — dataset stats (real vs synthetic rows, model info)
"""

import os
import joblib
import numpy as np
import pandas as pd
from flask import Flask, request, jsonify
from flask_cors import CORS
from sklearn.ensemble import RandomForestClassifier
from sklearn.cluster import KMeans
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

app = Flask(__name__)
CORS(app)

# ─── File paths ───────────────────────────────────────────────────────────────
DATASET_FILE = 'dataset.csv'
MODEL_FILE   = 'model.pkl'
KMEANS_FILE  = 'kmeans.pkl'
CLUSTER_MAP  = 'cluster_map.pkl'

FEATURES     = ['speed', 'accuracy', 'attention', 'memory', 'flexibility', 'reasoning']
N_CLUSTERS   = 5

# ─── Rule-based insights (runs on the backend, not the frontend) ──────────────
def generate_insights(features: dict) -> dict:
    """
    Returns insights and recommendations based on feature scores.
    All cognitive logic lives here — the frontend just displays what we return.
    """
    insights        = []
    recommendations = []
    LOW  = 45
    HIGH = 75

    speed       = features['speed']
    accuracy    = features['accuracy']
    attention   = features['attention']
    memory      = features['memory']
    flexibility = features['flexibility']
    reasoning   = features['reasoning']

    if speed < LOW and accuracy > HIGH:
        insights.append("Your profile shows a precision-first processing style — you prioritise accuracy over speed.")
        recommendations.append("Seek out untimed or self-paced learning environments where you can think deeply.")
        recommendations.append("Use structured outlines before starting complex tasks.")

    if speed > HIGH and accuracy < LOW:
        insights.append("You react quickly but may miss fine details under pressure.")
        recommendations.append("Apply a 'read-twice' rule for important decisions or data entry.")
        recommendations.append("Use digital checklists to catch steps you might skip when moving fast.")

    if flexibility < LOW:
        insights.append("Switching between different types of tasks appears to have a higher cognitive cost for you.")
        recommendations.append("Group similar tasks together in your schedule to reduce context-switching.")
        recommendations.append("Use a visual timer to signal transitions between task types.")

    if memory < LOW:
        insights.append("Holding several pieces of information in mind at once is challenging — this is very common.")
        recommendations.append("Externalise your memory: use notes, voice memos, or a 'second brain' app.")
        recommendations.append("Break complex instructions into single-step written actions.")

    if reasoning > HIGH and (memory < LOW or attention < LOW):
        insights.append("You show strong abstract reasoning even when memory or attention scores are lower.")
        recommendations.append("Focus your energy on strategy and problem-solving where your logic shines.")
        recommendations.append("Use automation or checklists to handle repetitive details.")

    if accuracy < 60 and memory < 60 and speed < 60:
        insights.append("Multiple lower scores together may indicate cognitive fatigue during this session.")
        recommendations.append("Try the assessment again after rest — fatigue significantly affects all scores.")
        recommendations.append("In daily work, simplify your workspace and reduce unnecessary notifications.")

    if not insights:
        insights.append("Your cognitive profile shows a balanced distribution across all measured areas.")
        recommendations.append("Continue with varied cognitive training to maintain this balanced performance.")

    return {"insights": insights, "recommendations": recommendations}


# ─── Model loader ─────────────────────────────────────────────────────────────
def load_models():
    clf         = None
    km          = None
    cluster_map = {}

    if os.path.exists(MODEL_FILE):
        clf = joblib.load(MODEL_FILE)
        print("✅ Classifier loaded")
    else:
        print("❌ model.pkl not found — run train_model.py first")

    if os.path.exists(KMEANS_FILE) and os.path.exists(CLUSTER_MAP):
        km          = joblib.load(KMEANS_FILE)
        cluster_map = joblib.load(CLUSTER_MAP)
        print("✅ K-Means + cluster map loaded")
    else:
        print("❌ kmeans.pkl / cluster_map.pkl not found — run train_model.py first")

    return clf, km, cluster_map


clf, km, cluster_map = load_models()


# ─── Dataset helpers ──────────────────────────────────────────────────────────
def append_session(features: dict, performance: str, brain_type: str):
    row = {col: features[col] for col in FEATURES}
    row['performance'] = performance
    row['brain_type']  = brain_type
    row['source']      = 'real'

    file_exists = os.path.exists(DATASET_FILE)
    pd.DataFrame([row]).to_csv(
        DATASET_FILE,
        mode='a',
        header=not file_exists,
        index=False
    )


def label_cluster_from_centroid(centroid):
    speed, accuracy, attention, memory, flexibility, reasoning = centroid
    if accuracy > 75 and speed < 50:
        return "PRECISION_ARCHITECT"
    elif speed > 75 and accuracy < 55:
        return "RAPID_FIRE_SPRINTER"
    elif speed > 70 and accuracy > 70 and memory > 70:
        return "BALANCED_SCHOLAR"
    elif reasoning > 75 and speed < 55:
        return "DELIBERATE_ANALYST"
    else:
        return "ADAPTIVE_GENERALIST"


# ─── POST /predict ─────────────────────────────────────────────────────────────
@app.route('/predict', methods=['POST'])
def predict():
    if clf is None or km is None:
        return jsonify({"error": "Models not loaded. Run train_model.py first."}), 503

    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "No JSON body received"}), 400

    missing = [f for f in FEATURES if f not in data]
    if missing:
        return jsonify({"error": f"Missing fields: {missing}"}), 400

    try:
        feature_values = np.array([[data[f] for f in FEATURES]])

        # ── Performance classification ──
        performance  = clf.predict(feature_values)[0]
        proba        = clf.predict_proba(feature_values)[0]
        confidence   = float(np.max(proba))

        # ── Brain-type clustering ──
        raw_cluster  = int(km.predict(feature_values)[0])
        brain_type   = cluster_map.get(raw_cluster, "ADAPTIVE_GENERALIST")

        # ── Rule-based insights ──
        support = generate_insights({f: data[f] for f in FEATURES})

        # ── Save to dataset ──
        append_session({f: data[f] for f in FEATURES}, performance, brain_type)

        return jsonify({
            "performance": performance,
            "confidence":  round(confidence, 4),
            "brain_type":  brain_type,
            "insights":    support["insights"],
            "recommendations": support["recommendations"]
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ─── POST /retrain ─────────────────────────────────────────────────────────────
@app.route('/retrain', methods=['POST'])
def retrain():
    global clf, km, cluster_map

    if not os.path.exists(DATASET_FILE):
        return jsonify({"error": "dataset.csv not found"}), 404

    df = pd.read_csv(DATASET_FILE)
    if len(df) < 50:
        return jsonify({"error": f"Only {len(df)} rows — need at least 50 to retrain"}), 400

    real_count      = int((df['source'] == 'real').sum())      if 'source' in df.columns else 0
    synthetic_count = int((df['source'] == 'synthetic').sum()) if 'source' in df.columns else len(df)

    X = df[FEATURES]
    y = df['performance']

    # ── Retrain classifier ──
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )
    new_clf = RandomForestClassifier(n_estimators=100, random_state=42)
    new_clf.fit(X_train, y_train)
    acc = accuracy_score(y_test, new_clf.predict(X_test))
    joblib.dump(new_clf, MODEL_FILE)

    # ── Retrain K-Means ──
    new_km = KMeans(n_clusters=N_CLUSTERS, init='k-means++', n_init=20, random_state=42)
    new_km.fit(X.values)
    new_cluster_map = {
        i: label_cluster_from_centroid(c)
        for i, c in enumerate(new_km.cluster_centers_)
    }
    joblib.dump(new_km, KMEANS_FILE)
    joblib.dump(new_cluster_map, CLUSTER_MAP)

    clf         = new_clf
    km          = new_km
    cluster_map = new_cluster_map

    return jsonify({
        "message":          "Models retrained successfully",
        "total_rows":       len(df),
        "real_sessions":    real_count,
        "synthetic_rows":   synthetic_count,
        "classifier_accuracy": round(acc, 4),
        "cluster_map":      new_cluster_map
    })


# ─── GET /status ───────────────────────────────────────────────────────────────
@app.route('/status', methods=['GET'])
def status():
    if not os.path.exists(DATASET_FILE):
        return jsonify({"error": "dataset.csv not found"}), 404

    df              = pd.read_csv(DATASET_FILE)
    real_count      = int((df['source'] == 'real').sum())      if 'source' in df.columns else 0
    synthetic_count = int((df['source'] == 'synthetic').sum()) if 'source' in df.columns else len(df)

    return jsonify({
        "total_rows":     len(df),
        "real_sessions":  real_count,
        "synthetic_rows": synthetic_count,
        "models_loaded":  clf is not None and km is not None,
        "ready_to_retrain_on_real": real_count >= 100   # suggested threshold
    })


# ─── Run ───────────────────────────────────────────────────────────────────────
if __name__ == '__main__':
    app.run(debug=True, port=5000)