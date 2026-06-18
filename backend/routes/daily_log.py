from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from extensions import db
from models.daily_log import DailyLog

daily_bp = Blueprint("daily_bp", __name__)

@daily_bp.route("/daily-log", methods=["POST"])
@jwt_required()
def add_daily_log():

    user_id = get_jwt_identity()

    data = request.get_json()

    log = DailyLog(
        user_id=user_id,
        mood=data.get("mood"),
        sleep_hours=data.get("sleep_hours"),
        energy_level=data.get("energy_level"),
        stress_level=data.get("stress_level"),
        notes=data.get("notes")
    )

    db.session.add(log)
    db.session.commit()

    return jsonify({
        "message": "Daily log added successfully"
    }), 201

@daily_bp.route("/daily-log-history", methods=["GET"])
@jwt_required()
def get_daily_logs():

    user_id = get_jwt_identity()

    logs = DailyLog.query.filter_by(
        user_id=user_id
    ).order_by(
        DailyLog.created_at.desc()
    ).all()

    result = []

    for log in logs:
        result.append({
            "id": log.id,
            "mood": log.mood,
            "sleep_hours": float(log.sleep_hours),
            "energy_level": log.energy_level,
            "stress_level": log.stress_level,
            "notes": log.notes,
            "created_at": str(log.created_at)
        })

    return jsonify(result), 200