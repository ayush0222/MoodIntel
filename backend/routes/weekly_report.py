from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from models.daily_log import DailyLog
from extensions import db
from models.weekly_report import WeeklyReport

weekly_bp = Blueprint("weekly_bp", __name__)

@weekly_bp.route("/weekly-risk", methods=["GET"])
@jwt_required()
def weekly_risk():

    user_id = get_jwt_identity()

    logs = DailyLog.query.filter_by(
        user_id=user_id
    ).all()

    if len(logs) == 0:
        return jsonify({
            "message": "No logs found"
        }), 404

    mood_map = {
    "Happy": 9,
    "Excited": 10,
    "Energetic": 9,
    "Neutral": 5,
    "Sad": 3,
    "Depressed": 1,
    "Anxious": 2,
    "Irritated": 4,
    "Angry": 2,
    "Stressed": 2
}

    total_mood = 0
    total_sleep = 0
    total_stress = 0

    for log in logs:
        total_mood += mood_map.get(log.mood, 5)
        total_sleep += float(log.sleep_hours)
        total_stress += log.stress_level

    avg_mood = total_mood / len(logs)
    avg_sleep = total_sleep / len(logs)
    avg_stress = total_stress / len(logs)

    risk_score = 0

    if avg_sleep < 5:
        risk_score += 30

    if avg_stress > 7:
        risk_score += 30

    if avg_mood < 4:
        risk_score += 40

    if risk_score >= 70:
        risk_level = "High"

    elif risk_score >= 40:
        risk_level = "Moderate"

    else:
        risk_level = "Low"

    recommendations = []

    if avg_sleep < 5:
        recommendations.append(
            "Improve sleep schedule"
        )

    if avg_stress > 7:
        recommendations.append(
            "Practice stress management"
        )

    if avg_mood < 4:
        recommendations.append(
            "Monitor mood changes closely"
        )

    return jsonify({
        "risk_level": risk_level,
        "risk_score": risk_score,
        "average_sleep": round(avg_sleep, 2),
        "average_stress": round(avg_stress, 2),
        "average_mood": round(avg_mood, 2),
        "recommendations": recommendations
    })

@weekly_bp.route("/save-weekly-report", methods=["POST"])
@jwt_required()
def save_weekly_report():

    user_id = get_jwt_identity()

    report = WeeklyReport(
        user_id=user_id,
        risk_score=50,
        risk_level="Moderate",
        recommendations="Maintain healthy sleep routine"
    )

    db.session.add(report)
    db.session.commit()

    return jsonify({
        "message": "Weekly report saved successfully"
    }), 201

@weekly_bp.route("/dashboard-summary", methods=["GET"])
@jwt_required()
def dashboard_summary():

    user_id = get_jwt_identity()

    logs = DailyLog.query.filter_by(
        user_id=user_id
    ).order_by(
        DailyLog.created_at.desc()
    ).all()

    if len(logs) == 0:

        return jsonify({
            "total_logs": 0,
            "latest_mood": "No Data",
            "average_sleep": 0,
            "risk_level": "Unknown"
        })

    total_logs = len(logs)

    latest_mood = logs[0].mood

    avg_sleep = sum(
        float(log.sleep_hours)
        for log in logs
    ) / total_logs

    risk_level = "Low"

    if avg_sleep < 5:
        risk_level = "Moderate"

    return jsonify({
        "total_logs": total_logs,
        "latest_mood": latest_mood,
        "average_sleep": round(avg_sleep, 2),
        "risk_level": risk_level
    })

@weekly_bp.route(
    "/weekly-report-history",
    methods=["GET"]
)
@jwt_required()
def weekly_report_history():

    user_id = get_jwt_identity()

    reports = WeeklyReport.query.filter_by(
        user_id=user_id
    ).all()

    result = []

    for report in reports:

        result.append({
            "risk_score": report.risk_score,
            "risk_level": report.risk_level,
            "recommendations":
                report.recommendations,
            "generated_at":
                str(report.generated_at)
        })

    return jsonify(result)

