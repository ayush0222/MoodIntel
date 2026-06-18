from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime, timedelta

from models.daily_log import DailyLog
from models.analysis_history import AnalysisHistory

bipolar_care_bp = Blueprint("bipolar_care_bp", __name__)


def get_risk_from_score(score):
    if score >= 13:
        return "High Risk"
    elif score >= 7:
        return "Moderate Risk"
    return "Low Risk"


@bipolar_care_bp.route("/bipolar-care-plan", methods=["GET"])
@jwt_required()
def bipolar_care_plan():

    user_id = get_jwt_identity()
    now = datetime.utcnow()
    start_30 = now - timedelta(days=30)

    logs = DailyLog.query.filter(
        DailyLog.user_id == user_id,
        DailyLog.created_at >= start_30
    ).order_by(DailyLog.created_at.asc()).all()

    analysis = AnalysisHistory.query.filter(
        AnalysisHistory.user_id == user_id,
        AnalysisHistory.created_at >= start_30
    ).order_by(AnalysisHistory.created_at.asc()).all()

    if not logs and not analysis:
        return jsonify({
            "message": "No data found. Please add daily logs or analysis first."
        }), 404

    low_sleep_days = 0
    high_energy_days = 0
    high_stress_days = 0
    depressed_days = 0
    elevated_days = 0
    mood_changes = 0
    score = 0

    previous_mood = None

    for log in logs:
        mood = (log.mood or "").lower()
        sleep = float(log.sleep_hours or 0)
        energy = int(log.energy_level or 0)
        stress = int(log.stress_level or 0)

        if sleep < 5:
            low_sleep_days += 1
            score += 2

        if energy >= 8:
            high_energy_days += 1
            score += 2

        if sleep < 5 and energy >= 8:
            score += 4

        if stress >= 8:
            high_stress_days += 1
            score += 2

        if mood in ["sad", "depressed"]:
            depressed_days += 1
            score += 3

        if mood in ["excited", "energetic"]:
            elevated_days += 1
            score += 2

        if previous_mood and previous_mood != mood:
            mood_changes += 1
            score += 1

        previous_mood = mood

    for item in analysis:
        if item.risk_level and "high" in item.risk_level.lower():
            score += 3

    risk_level = get_risk_from_score(score)

    detected_patterns = []

    if low_sleep_days >= 2 and high_energy_days >= 2:
        detected_patterns.append("Low sleep with high energy pattern")

    if mood_changes >= 4:
        detected_patterns.append("Frequent mood fluctuation")

    if depressed_days >= 3:
        detected_patterns.append("Repeated depressed/sad mood pattern")

    if elevated_days >= 3:
        detected_patterns.append("Repeated elevated/high energy mood pattern")

    if high_stress_days >= 3:
        detected_patterns.append("Repeated high stress pattern")

    if not detected_patterns:
        detected_patterns.append("No strong repeated bipolar pattern detected yet")

    daily_care_plan = [
        "Track mood, sleep, stress and energy today.",
        "Maintain fixed sleep and wake-up time.",
        "Avoid caffeine or heavy screen use at night.",
        "Do 10 minutes light walk or stretching.",
        "Write a short journal about your mood triggers."
    ]

    sleep_plan = [
        "Target 7–8 hours of sleep.",
        "Avoid mobile screen 30 minutes before sleep.",
        "Keep room calm and dark.",
        "Avoid late-night caffeine.",
        "If sleep is below 5 hours repeatedly, consult a professional."
    ]

    mood_stability_plan = [
        "Follow the same daily routine.",
        "Avoid sudden overstimulation.",
        "Track mood changes daily.",
        "Identify triggers such as stress, conflict, lack of sleep.",
        "Do calming activity when mood feels too elevated or too low."
    ]

    if risk_level == "High Risk":
        care_strategy = [
            "Speak with a trusted person today.",
            "Avoid staying alone if you feel emotionally unsafe.",
            "Prioritize sleep stabilization immediately.",
            "Avoid impulsive decisions during high-energy mood.",
            "Consult a mental health professional as soon as possible."
        ]

        warning_signs = [
            "Very low sleep with very high energy",
            "Repeated mood swings",
            "Depressed mood for multiple days",
            "Feeling hopeless or unsafe",
            "Extreme irritability or impulsive behavior"
        ]

        doctor_suggestion = (
            "High-risk pattern detected. Professional consultation is strongly recommended."
        )

    elif risk_level == "Moderate Risk":
        care_strategy = [
            "Improve sleep routine for the next 7 days.",
            "Practice deep breathing for 5 minutes daily.",
            "Reduce stress triggers.",
            "Continue daily tracking.",
            "Talk to a counselor if symptoms continue."
        ]

        warning_signs = [
            "Stress increasing",
            "Sleep reducing",
            "Mood changing frequently",
            "Low motivation",
            "High energy with reduced sleep"
        ]

        doctor_suggestion = (
            "Moderate pattern detected. If symptoms continue, consult a counselor or mental health professional."
        )

    else:
        care_strategy = [
            "Continue regular mood tracking.",
            "Maintain healthy sleep routine.",
            "Exercise lightly.",
            "Keep social connection active.",
            "Review weekly report regularly."
        ]

        warning_signs = [
            "Sudden sleep drop",
            "High stress for multiple days",
            "Repeated sad mood",
            "Repeated high energy with low sleep"
        ]

        doctor_suggestion = (
            "Current risk appears low. Continue monitoring for early awareness."
        )

    fifteen_day_strategy = [
        "Compare mood changes across the last 15 days.",
        "Focus on reducing stress below 5/10.",
        "Keep sleep above 6 hours for most days.",
        "Avoid repeated late nights.",
        "Complete daily logs consistently."
    ]

    thirty_day_recovery_plan = [
        "Build a stable monthly sleep routine.",
        "Track mood swings and triggers.",
        "Review weekly and monthly risk reports.",
        "Maintain exercise, journaling and social support.",
        "Seek professional help if high-risk pattern repeats."
    ]

    return jsonify({
        "risk_level": risk_level,
        "risk_score": score,
        "detected_patterns": detected_patterns,
        "daily_care_plan": daily_care_plan,
        "care_strategy": care_strategy,
        "fifteen_day_strategy": fifteen_day_strategy,
        "thirty_day_recovery_plan": thirty_day_recovery_plan,
        "sleep_plan": sleep_plan,
        "mood_stability_plan": mood_stability_plan,
        "warning_signs": warning_signs,
        "doctor_suggestion": doctor_suggestion,
        "stats": {
            "total_logs": len(logs),
            "low_sleep_days": low_sleep_days,
            "high_energy_days": high_energy_days,
            "high_stress_days": high_stress_days,
            "depressed_days": depressed_days,
            "elevated_days": elevated_days,
            "mood_changes": mood_changes
        },
        "note": "This is an AI-based personalized self-care plan for early awareness. It is not a medical diagnosis or replacement for professional treatment."
    }), 200