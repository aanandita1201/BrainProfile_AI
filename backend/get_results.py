import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report

# ── Step 1: Generate Synthetic Data ──
np.random.seed(42)
data = np.random.randint(0, 101, size=(1000, 6))
df = pd.DataFrame(data, columns=[
    'speed', 'accuracy', 'attention',
    'memory', 'flexibility', 'reasoning'
])

def calculate_performance(row):
    score = row.mean()
    if score > 70:
        return "High Performance"
    elif score > 40:
        return "Moderate Performance"
    else:
        return "Low Performance"

df['performance'] = df.apply(calculate_performance, axis=1)

print("Dataset shape:", df.shape)
print("\nFirst 5 rows:")
print(df.head())
print("\nClass distribution:")
print(df['performance'].value_counts())

# ── Step 2: Train/Test Split ──
X = df.drop('performance', axis=1)
y = df['performance']

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# ── Step 3: Train Models ──
models = {
    "Random Forest": RandomForestClassifier(n_estimators=100, random_state=42),
    "Decision Tree": DecisionTreeClassifier(random_state=42),
    "Logistic Regression": LogisticRegression(max_iter=1000)
}

results = {}
predictions = {}

print("\n===== TRAINING MODELS =====")
for name, model in models.items():
    model.fit(X_train, y_train)
    y_pred = model.predict(X_test)

    acc = accuracy_score(y_test, y_pred) * 100
    results[name] = acc
    predictions[name] = y_pred

    print(f"{name}: {acc:.1f}%")

# ── Step 4: Classification Reports for All Models ──
print("\n===== CLASSIFICATION REPORTS =====")
for name in models:
    print(f"\n--- {name} ---")
    print(classification_report(y_test, predictions[name]))

# ── Step 5: Model Accuracy Bar Chart ──
plt.figure(figsize=(9, 5))
colors = ['#2196F3', '#4CAF50', '#FF5722']

bars = plt.bar(results.keys(), results.values(), color=colors, width=0.5)

for bar, val in zip(bars, results.values()):
    plt.text(
        bar.get_x() + bar.get_width()/2,
        bar.get_height() + 0.5,
        f'{val:.1f}%',
        ha='center',
        fontweight='bold',
        fontsize=12
    )

plt.ylim(0, 115)
plt.ylabel('Accuracy (%)', fontsize=12)
plt.title('Model Accuracy Comparison', fontsize=14, fontweight='bold')
plt.tight_layout()
plt.savefig('model_accuracy_comparison.png', dpi=150)
plt.show()

print("Saved: model_accuracy_comparison.png")

# ── Step 6: Feature Distribution Plot ──
features = ['speed', 'accuracy', 'attention', 'memory', 'flexibility', 'reasoning']

fig, axes = plt.subplots(2, 3, figsize=(14, 8))

for i, col in enumerate(features):
    ax = axes[i // 3][i % 3]
    sns.histplot(df[col], kde=True, ax=ax, color='steelblue')
    ax.set_title(f'Distribution of {col.capitalize()}')
    ax.set_xlabel('Score (0-100)')

plt.suptitle('Distribution of Cognitive Feature Scores with KDE', fontsize=14, fontweight='bold')
plt.tight_layout()
plt.savefig('feature_distributions.png', dpi=150)
plt.show()

print("Saved: feature_distributions.png")

# ── Step 7: Performance Class Pie Chart ──
counts = df['performance'].value_counts()

plt.figure(figsize=(7, 7))
plt.pie(
    counts,
    labels=counts.index,
    autopct='%1.1f%%',
    colors=['#4CAF50', '#FF9800', '#F44336'],
    startangle=140
)

plt.title('Cognitive Performance Category Distribution', fontsize=14, fontweight='bold')
plt.savefig('performance_distribution.png', dpi=150)
plt.show()

print("Saved: performance_distribution.png")

# ── Step 8: Correlation Heatmap ──
plt.figure(figsize=(8, 6))

sns.heatmap(
    df[features].corr(),
    annot=True,
    fmt='.2f',
    cmap='coolwarm',
    square=True
)

plt.title('Correlation Heatmap of Cognitive Features', fontsize=13, fontweight='bold')
plt.tight_layout()
plt.savefig('correlation_heatmap.png', dpi=150)
plt.show()

print("Saved: correlation_heatmap.png")

# ── Step 9: Feature Importance Plot ──
rf = RandomForestClassifier(n_estimators=100, random_state=42)
rf.fit(X_train, y_train)

importances = rf.feature_importances_

plt.figure(figsize=(8, 5))
plt.barh(features, importances, color='indigo')

plt.xlabel('Importance Score')
plt.title('Feature Importance – Random Forest Classifier', fontsize=13, fontweight='bold')
plt.tight_layout()
plt.savefig('feature_importance.png', dpi=150)
plt.show()

print("Saved: feature_importance.png")

# ── Final Output Summary ──
print("\n===== ALL DONE =====")
print("Screenshots to take for your report:")
print("  1. Dataset head")
print("  2. Classification reports for all models")
print("  3. model_accuracy_comparison.png")
print("  4. feature_distributions.png")
print("  5. performance_distribution.png")
print("  6. correlation_heatmap.png")
print("  7. feature_importance.png")