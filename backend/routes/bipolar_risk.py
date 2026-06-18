from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime, timedelta

from models.daily_log import DailyLog
from models.analysis_history import AnalysisHistory

bipolar_bp = Blueprint("bipolar_bp", __name__)


def mood_score(mood):
    if not mood:
        return 0

    mood = mood.lower()

    if mood in ["depressed", "sad", "angry", "stressed", "anxious"]:
        return 3

    if mood in ["excited", "energetic", "irritated"]:
        return 2

    return 0


def risk_level(score):
    if score >= 13:
        return "High Risk"
    elif score >= 7:
        return "Moderate Risk"
    return "Low Risk"


def analyze_logs(logs, analysis_records, days):
    score = 0
    reasons = []

    total_logs = len(logs)

    if total_logs == 0:
        return {
            "days": days,
            "risk_level": "No Data",
            "risk_score": 0,
            "summary": "No daily log data available.",
            "reasons": ["Please add daily logs for better bipolar pattern detection."],
            "stats": {
                "total_logs": 0,
                "low_sleep_days": 0,
                "high_energy_days": 0,
                "high_stress_days": 0,
                "depressed_days": 0,
                "elevated_days": 0,
                "mood_changes": 0,
                "ai_high_risk_count": 0
            }
        }

    low_sleep_days = 0
    high_energy_days = 0
    high_stress_days = 0
    depressed_days = 0
    elevated_days = 0
    mood_changes = 0

    previous_mood = None

    for log in logs:
        mood = (log.mood or "").lower()

        sleep = float(log.sleep_hours or 0)
        energy = int(log.energy_level or 0)
        stress = int(log.stress_level or 0)

        score += mood_score(log.mood)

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

        if mood in ["excited", "energetic"]:
            elevated_days += 1

        if previous_mood and previous_mood != mood:
            mood_changes += 1
            score += 1

        previous_mood = mood

    ai_high_risk_count = 0

    for item in analysis_records:
        if item.risk_level and "high" in item.risk_level.lower():
            ai_high_risk_count += 1
            score += 3

    if low_sleep_days >= 3:
        reasons.append(f"{low_sleep_days} days low sleep detected.")

    if high_energy_days >= 2:
        reasons.append(f"{high_energy_days} days high energy detected.")

    if low_sleep_days >= 2 and high_energy_days >= 2:
        reasons.append("Low sleep with high energy pattern detected.")

    if depressed_days >= 3:
        reasons.append(f"{depressed_days} days depressed/sad mood detected.")

    if high_stress_days >= 3:
        reasons.append(f"{high_stress_days} days high stress detected.")

    if mood_changes >= 4:
        reasons.append("Frequent mood changes detected.")

    if ai_high_risk_count > 0:
        reasons.append(f"{ai_high_risk_count} high-risk AI analysis result found.")

    if not reasons:
        reasons.append("No strong repeated bipolar risk pattern detected.")

    level = risk_level(score)

    if days == 1:
        summary = "Daily mood risk is based on today’s mood, sleep, stress and energy."
    elif days == 15:
        summary = "15-day bipolar pattern checks mood fluctuation, sleep drop, energy rise and stress pattern."
    else:
        summary = "30-day bipolar risk checks long-term repeated mood, sleep, stress, energy and AI analysis patterns."

    return {
        "days": days,
        "risk_level": level,
        "risk_score": score,
        "summary": summary,
        "reasons": reasons,
        "stats": {
            "total_logs": total_logs,
            "low_sleep_days": low_sleep_days,
            "high_energy_days": high_energy_days,
            "high_stress_days": high_stress_days,
            "depressed_days": depressed_days,
            "elevated_days": elevated_days,
            "mood_changes": mood_changes,
            "ai_high_risk_count": ai_high_risk_count
        }
    }


@bipolar_bp.route("/bipolar-risk-summary", methods=["GET"])
@jwt_required()
def bipolar_risk_summary():
    user_id = get_jwt_identity()

    now = datetime.utcnow()

    def get_logs(days):
        start_date = now - timedelta(days=days)

        return DailyLog.query.filter(
            DailyLog.user_id == user_id,
            DailyLog.created_at >= start_date
        ).order_by(
            DailyLog.created_at.asc()
        ).all()

    def get_analysis(days):
        start_date = now - timedelta(days=days)

        return AnalysisHistory.query.filter(
            AnalysisHistory.user_id == user_id,
            AnalysisHistory.created_at >= start_date
        ).order_by(
            AnalysisHistory.created_at.asc()
        ).all()

    latest_log = DailyLog.query.filter_by(
        user_id=user_id
    ).order_by(
        DailyLog.created_at.desc()
    ).limit(1).all()

    daily_logs = latest_log
    fifteen_logs = get_logs(15)
    thirty_logs = get_logs(30)

    latest_analysis = AnalysisHistory.query.filter_by(
        user_id=user_id
    ).order_by(
        AnalysisHistory.created_at.desc()
    ).limit(1).all()

    daily_analysis = latest_analysis
    fifteen_analysis = get_analysis(15)
    thirty_analysis = get_analysis(30)

    daily_result = analyze_logs(daily_logs, daily_analysis, 1)
    fifteen_result = analyze_logs(fifteen_logs, fifteen_analysis, 15)
    thirty_result = analyze_logs(thirty_logs, thirty_analysis, 30)

    overall_risk = thirty_result["risk_level"]

    if thirty_result["risk_level"] == "No Data":
        overall_risk = fifteen_result["risk_level"]

    if fifteen_result["risk_level"] == "High Risk" or daily_result["risk_level"] == "High Risk":
        overall_risk = "High Risk"

    symptoms = []

    stats = thirty_result["stats"]

    if stats["low_sleep_days"] >= 3:
        symptoms.append("Repeated low sleep pattern")

    if stats["high_energy_days"] >= 3:
        symptoms.append("Repeated high energy pattern")

    if stats["mood_changes"] >= 5:
        symptoms.append("Frequent mood fluctuation")

    if stats["depressed_days"] >= 3:
        symptoms.append("Repeated sad/depressed mood")

    if stats["high_stress_days"] >= 3:
        symptoms.append("Repeated high stress")

    if not symptoms:
        symptoms.append("No strong long-term bipolar pattern found yet")

    return jsonify({
        "daily_result": daily_result,
        "fifteen_day_result": fifteen_result,
        "thirty_day_result": thirty_result,
        "overall_risk": overall_risk,
        "possible_symptoms": symptoms,
        "note": "This is an early detection and awareness result, not a medical diagnosis. Please consult a mental health professional for confirmation."
    }), 200