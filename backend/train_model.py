"""
What it does:
  1. Generates 1000 synthetic sessions and saves them to dataset.csv
     (only if dataset.csv doesn't already exist, so it never overwrites real data)
  2. Trains a Random Forest classifier  → model.pkl      (performance label)
  3. Trains a K-Means clusterer (k=5)   → kmeans.pkl     (brain type)
  4. Saves a cluster_map.pkl that maps raw K-Means cluster indices
     to named brain-type labels based on centroid characteristics
"""

import os
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.cluster import KMeans
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
import joblib

# ─── Paths ────────────────────────────────────────────────────────────────────
DATASET_FILE  = 'dataset.csv'
MODEL_FILE    = 'model.pkl'
KMEANS_FILE   = 'kmeans.pkl'
CLUSTER_MAP   = 'cluster_map.pkl'

FEATURES      = ['speed', 'accuracy', 'attention', 'memory', 'flexibility', 'reasoning']
N_CLUSTERS    = 6   # matches the 5 brain types we actually distinguish

# ─── Brain-type labels (must match CLUSTER_DETAILS keys in types.ts) ──────────
BRAIN_TYPE_NAMES = [
    "PRECISION_ARCHITECT",   # high accuracy, lower speed
    "RAPID_FIRE_SPRINTER",   # high speed, lower accuracy
    "BALANCED_SCHOLAR",      # high on everything
    "DELIBERATE_ANALYST",    # high reasoning, lower speed
    "ADAPTIVE_GENERALIST",   # average across the board
]


# ─── Step 1: Generate synthetic data ──────────────────────────────────────────
def generate_synthetic_data(n=1000):
    np.random.seed(42)
    data = np.random.randint(0, 101, size=(n, len(FEATURES)))
    df = pd.DataFrame(data, columns=FEATURES)

    def label_performance(row):
        score = row.mean()
        if score > 70:
            return "High Performance"
        elif score > 40:
            return "Moderate Performance"
        else:
            return "Low Performance"

    df['performance'] = df.apply(label_performance, axis=1)
    df['source'] = 'synthetic'   
    return df


def seed_dataset():
    """Write synthetic data to dataset.csv only if the file doesn't exist yet."""
    if os.path.exists(DATASET_FILE):
        existing = pd.read_csv(DATASET_FILE)
        print(f"dataset.csv already exists with {len(existing)} rows — skipping seed.")
        return existing
    
    print("Generating 1000 synthetic sessions...")
    df = generate_synthetic_data(1000)
    df.to_csv(DATASET_FILE, index=False)
    print(f"Saved to {DATASET_FILE}")
    return df


# ─── Step 2: Train classifier ─────────────────────────────────────────────────
def train_classifier(df):
    X = df[FEATURES]
    y = df['performance']

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    clf = RandomForestClassifier(n_estimators=100, random_state=42)
    clf.fit(X_train, y_train)

    y_pred = clf.predict(X_test)
    acc = accuracy_score(y_test, y_pred)

    print(f"\nClassifier accuracy: {acc:.2%}")
    print(classification_report(y_test, y_pred, zero_division=0))

    joblib.dump(clf, MODEL_FILE)
    print(f"Saved classifier → {MODEL_FILE}")
    return clf


# ─── Step 3: Train K-Means and build cluster→brain-type map ───────────────────
def label_cluster(centroid):
    """
    Rule-based labelling from centroid coordinates.
    Centroid is [speed, accuracy, attention, memory, flexibility, reasoning].
    """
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


def train_kmeans(df):
    X = df[FEATURES].values

    km = KMeans(n_clusters=N_CLUSTERS, init='k-means++', n_init=20, random_state=42)
    km.fit(X)

    # Build a map: raw cluster index → brain-type name
    cluster_map = {}
    for idx, centroid in enumerate(km.cluster_centers_):
        cluster_map[idx] = label_cluster(centroid)

    print(f"\nCluster → Brain Type mapping:")
    for k, v in cluster_map.items():
        c = km.cluster_centers_[k]
        print(f"  Cluster {k} → {v}  "
              f"(speed={c[0]:.0f}, acc={c[1]:.0f}, mem={c[3]:.0f}, reason={c[5]:.0f})")

    joblib.dump(km, KMEANS_FILE)
    joblib.dump(cluster_map, CLUSTER_MAP)
    print(f"Saved K-Means → {KMEANS_FILE}")
    print(f"Saved cluster map → {CLUSTER_MAP}")
    return km, cluster_map


# ─── Main ─────────────────────────────────────────────────────────────────────
if __name__ == '__main__':
    print("=" * 50)
    print("  Cognitive Assessment — First-Run Training")
    print("=" * 50)

    df = seed_dataset()
    train_classifier(df)
    train_kmeans(df)

    print("\nAll done. You can now start the server with:  python app.py")