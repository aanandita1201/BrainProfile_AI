import pandas as pd
import numpy as np
import joblib
from sklearn.metrics import silhouette_score, davies_bouldin_score
from sklearn.decomposition import PCA

FEATURES = ['speed','accuracy','attention','memory','flexibility','reasoning']

df = pd.read_csv('dataset.csv')
X = df[FEATURES].values

km         = joblib.load('kmeans.pkl')
cluster_map = joblib.load('cluster_map.pkl')

labels = km.labels_
brain_types = [cluster_map[l] for l in labels]
df['cluster'] = labels
df['brain_type'] = brain_types

# ── Metrics
sil = silhouette_score(X, labels)
db  = davies_bouldin_score(X, labels)

print("=" * 55)
print("  K-Means Evaluation Results")
print("=" * 55)
print(f"\nSilhouette Score      : {sil:.4f}  (higher is better, max 1.0)")
print(f"Davies-Bouldin Index  : {db:.4f}  (lower is better, min 0.0)")
print(f"Inertia (WCSS)        : {km.inertia_:.2f}")
print(f"K (clusters)          : {km.n_clusters}")

print("\n── Cluster Sizes & Brain Type Mapping ──")
for i in range(km.n_clusters):
    n = (labels == i).sum()
    pct = n / len(df) * 100
    print(f"  Cluster {i}  →  {cluster_map[i]:<25}  {n:4d} rows  ({pct:.1f}%)")

print("\n── Centroids ──")
print(f"{'Cluster':<10} {'BrainType':<25} " + "  ".join(f"{f[:5]:>5}" for f in FEATURES))
for i, c in enumerate(km.cluster_centers_):
    vals = "  ".join(f"{v:5.1f}" for v in c)
    print(f"  {i:<8} {cluster_map[i]:<25} {vals}")

print("\n── Brain Type vs Performance ──")
ct = pd.crosstab(df['brain_type'], df['performance'])
print(ct.to_string())

print("\n── Per-Cluster Feature Means ──")
means = df.groupby('brain_type')[FEATURES].mean().round(1)
print(means.to_string())