from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.daily_log import DailyLog
import joblib
import pandas as pd

ai_bp = Blueprint("ai_bp", __name__)

model = joblib.load("ml_models/risk_model.pkl")
encoders = joblib.load("ml_models/encoders.pkl")

@ai_bp.route("/ai-risk-prediction", methods=["GET"])
@jwt_required()
def predict_risk():
    user_id = get_jwt_identity()

    logs = DailyLog.query.filter_by(user_id=user_id).all()

    if len(logs) == 0:
        return jsonify({"message": "No logs found"}), 404

    latest = logs[-1]

    if latest.mood in ["Sad", "Depressed"]:
        mood_score = 1
    elif latest.mood in ["Anxious", "Stressed", "Angry"]:
        mood_score = 2
    elif latest.mood == "Neutral":
        mood_score = 5
    else:
        mood_score = 9

    if mood_score <= 2:
        mood_swings = "High"
    elif mood_score <= 5:
        mood_swings = "Medium"
    else:
        mood_swings = "Low"

    data = pd.DataFrame([{
        "Growing_Stress": "Yes" if latest.stress_level > 7 else "No",
        "Changes_Habits": "Yes",
        "Mood_Swings": mood_swings,
        "Coping_Struggles": "Yes" if latest.stress_level > 7 else "No",
        "Work_Interest": "No",
        "Social_Weakness": "No"
    }])

    for col in data.columns:
        data[col] = encoders[col].transform(data[col])

    prediction = model.predict(data)

    risk = "High Risk"
    if prediction[0] == 0:
        risk = "Low Risk"

    recommendations = []

    if risk == "High Risk":
        recommendations = [
            "Maintain a fixed sleep schedule.",
            "Avoid caffeine and late-night screen time.",
            "Talk to a trusted person or counselor.",
            "Track mood daily for early warning signs."
        ]
    else:
        recommendations = [
            "Continue daily mood tracking.",
            "Maintain exercise and sleep routine.",
            "Practice breathing or meditation for stress control."
        ]

    symptoms = [
        "Mood swings",
        "Sleep disturbance",
        "Low or high energy",
        "Stress changes",
        "Reduced work interest",
        "Social withdrawal"
    ]

    return jsonify({
        "ai_risk_prediction": risk,
        "symptoms": symptoms,
        "recommendations": recommendations
    })