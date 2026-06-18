from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from models.daily_log import DailyLog
from models.analysis_history import AnalysisHistory

care_bp = Blueprint("care_bp", __name__)


@care_bp.route("/personalized-care-plan", methods=["GET"])
@jwt_required()
def personalized_care_plan():

    user_id = get_jwt_identity()

    latest_log = DailyLog.query.filter_by(
        user_id=user_id
    ).order_by(
        DailyLog.created_at.desc()
    ).first()

    latest_analysis = AnalysisHistory.query.filter_by(
        user_id=user_id
    ).order_by(
        AnalysisHistory.created_at.desc()
    ).first()

    if not latest_log and not latest_analysis:
        return jsonify({
            "message": "No data found. Please add daily log or analysis first."
        }), 404

    mood = latest_log.mood if latest_log else latest_analysis.detected_mood
    stress = latest_log.stress_level if latest_log else 0
    sleep = latest_log.sleep_hours if latest_log else 0
    energy = latest_log.energy_level if latest_log else 0

    risk_level = "Low Risk"

    if latest_analysis:
        risk_level = latest_analysis.risk_level

    if stress and stress >= 8:
        risk_level = "High Risk"
    elif stress and stress >= 5 and risk_level != "High Risk":
        risk_level = "Moderate Risk"

    symptoms = []
    daily_tasks = []
    weekly_goals = []
    care_tips = []

    mood_text = mood.lower() if mood else ""

    if (
        "depressed" in mood_text
        or "sad" in mood_text
        or risk_level == "High Risk"
    ):
        symptoms = [
            "Low mood or sadness",
            "Possible emotional distress",
            "Low motivation",
            "Need for extra support"
        ]

        daily_tasks = [
            "Take a 10-minute walk.",
            "Talk to one trusted person.",
            "Write your thoughts in a journal.",
            "Drink enough water.",
            "Sleep at a fixed time."
        ]

        weekly_goals = [
            "Maintain daily mood tracking.",
            "Avoid isolation.",
            "Follow a regular sleep routine.",
            "Do light physical activity 4 days this week."
        ]

        care_tips = [
            "Do not stay alone if you feel emotionally unsafe.",
            "Contact a counselor or mental health professional if symptoms continue.",
            "Use emergency support if risk feels serious."
        ]

    elif (
        "anxious" in mood_text
        or "stress" in mood_text
        or "stressed" in mood_text
        or risk_level == "Moderate Risk"
    ):
        symptoms = [
            "Stress or worry",
            "Overthinking",
            "Restlessness",
            "Difficulty relaxing"
        ]

        daily_tasks = [
            "Practice deep breathing for 5 minutes.",
            "Reduce caffeine.",
            "Take short breaks while studying or working.",
            "Write down your main worries.",
            "Avoid screen time 30 minutes before sleep."
        ]

        weekly_goals = [
            "Follow a fixed sleep schedule.",
            "Do meditation or breathing exercise daily.",
            "Track stress triggers.",
            "Keep workload organized."
        ]

        care_tips = [
            "Break big tasks into small steps.",
            "Use grounding technique: 5 things you see, 4 you feel, 3 you hear.",
            "Talk to someone if anxiety becomes hard to manage."
        ]

    elif (
        "excited" in mood_text
        or "energetic" in mood_text
    ):
        symptoms = [
            "High energy",
            "Possible mood elevation",
            "Need to monitor sleep",
            "Possible restlessness"
        ]

        daily_tasks = [
            "Sleep on time.",
            "Avoid overstimulation at night.",
            "Do calming activity for 15 minutes.",
            "Track sleep and energy carefully.",
            "Avoid excessive caffeine."
        ]

        weekly_goals = [
            "Maintain 7-8 hours sleep.",
            "Monitor mood swings.",
            "Keep daily routine balanced.",
            "Avoid late-night screen use."
        ]

        care_tips = [
            "If high energy continues with low sleep, consult a professional.",
            "Keep routine stable.",
            "Avoid impulsive decisions during high-energy mood."
        ]

    else:
        symptoms = [
            "Stable or neutral mood",
            "No strong negative signal detected"
        ]

        daily_tasks = [
            "Continue daily mood logging.",
            "Maintain sleep routine.",
            "Do light exercise.",
            "Practice gratitude journaling.",
            "Stay socially connected."
        ]

        weekly_goals = [
            "Keep tracking mood daily.",
            "Maintain balanced routine.",
            "Sleep 7-8 hours regularly.",
            "Review weekly report."
        ]

        care_tips = [
            "Continue healthy habits.",
            "Monitor changes in mood, sleep and stress.",
            "Use AI tools regularly for better insights."
        ]

    return jsonify({
        "mood": mood,
        "risk_level": risk_level,
        "sleep_hours": sleep,
        "stress_level": stress,
        "energy_level": energy,
        "symptoms": symptoms,
        "daily_tasks": daily_tasks,
        "weekly_goals": weekly_goals,
        "care_tips": care_tips,
        "note": "This is an AI-based self-care plan, not a medical diagnosis or replacement for professional treatment."
    }), 200