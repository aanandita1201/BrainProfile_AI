# Cognitive Assessment System - ML Backend

This is the Flask-based machine learning backend for the Cognitive Assessment System.

## Setup Instructions

1. **Install Dependencies:**
   Make sure you have Python installed. Then run:
   ```bash
   pip install -r requirements.txt
   ```

2. **Train the Model:**
   Generate the synthetic dataset and train the Random Forest model:
   ```bash
   python train_model.py
   ```
   This will create a `model.pkl` file in the `backend` directory.

3. **Run the API Server:**
   Start the Flask server:
   ```bash
   python app.py
   ```
   The server will run on `http://localhost:5000`.

## API Endpoints

### POST /predict
Predicts cognitive risk based on 6 features.

**Input JSON:**
```json
{
  "speed": 85,
  "accuracy": 90,
  "attention": 75,
  "memory": 80,
  "flexibility": 70,
  "reasoning": 95
}
```

**Output JSON:**
```json
{
  "risk": "Low Risk",
  "confidence": 0.92
}
```

## How it Works
1. **Data Generation:** `train_model.py` creates 1000 synthetic samples where "Risk" is determined by the average score across all 6 cognitive dimensions.
2. **Model Training:** A Random Forest Classifier is trained to recognize these patterns.
3. **Inference:** The Flask app loads the saved model and uses it to classify incoming feature vectors from the React frontend.
4. **Fallback:** If the backend is not running, the frontend automatically falls back to its original rule-based logic.
