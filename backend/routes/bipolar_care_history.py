import json
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity

from extensions import db
from models.bipolar_care_history import BipolarCareHistory

bipolar_care_history_bp = Blueprint(
    "bipolar_care_history_bp",
    __name__
)


def to_json_text(value):
    return json.dumps(value or [])


def from_json_text(value):
    try:
        return json.loads(value or "[]")
    except Exception:
        return []


@bipolar_care_history_bp.route(
    "/save-bipolar-care-plan",
    methods=["POST", "OPTIONS"]
)
@jwt_required()
def save_bipolar_care_plan():

    if request.method == "OPTIONS":
        return jsonify({"status": "ok"}), 200

    user_id = get_jwt_identity()
    data = request.get_json()

    history = BipolarCareHistory(
        user_id=user_id,
        risk_level=data.get("risk_level"),
        risk_score=data.get("risk_score"),
        detected_patterns=to_json_text(data.get("detected_patterns")),
        daily_care_plan=to_json_text(data.get("daily_care_plan")),
        care_strategy=to_json_text(data.get("care_strategy")),
        fifteen_day_strategy=to_json_text(data.get("fifteen_day_strategy")),
        thirty_day_recovery_plan=to_json_text(
            data.get("thirty_day_recovery_plan")
        ),
        sleep_plan=to_json_text(data.get("sleep_plan")),
        mood_stability_plan=to_json_text(
            data.get("mood_stability_plan")
        ),
        warning_signs=to_json_text(data.get("warning_signs")),
        doctor_suggestion=data.get("doctor_suggestion"),
        note=data.get("note"),
    )

    db.session.add(history)
    db.session.commit()

    return jsonify({
        "message": "Bipolar care plan saved successfully"
    }), 201


@bipolar_care_history_bp.route(
    "/bipolar-care-history",
    methods=["GET"]
)
@jwt_required()
def get_bipolar_care_history():

    user_id = get_jwt_identity()

    records = BipolarCareHistory.query.filter_by(
        user_id=user_id
    ).order_by(
        BipolarCareHistory.created_at.desc()
    ).all()

    result = []

    for item in records:
        result.append({
            "id": item.id,
            "risk_level": item.risk_level,
            "risk_score": item.risk_score,
            "detected_patterns": from_json_text(item.detected_patterns),
            "daily_care_plan": from_json_text(item.daily_care_plan),
            "care_strategy": from_json_text(item.care_strategy),
            "fifteen_day_strategy": from_json_text(
                item.fifteen_day_strategy
            ),
            "thirty_day_recovery_plan": from_json_text(
                item.thirty_day_recovery_plan
            ),
            "sleep_plan": from_json_text(item.sleep_plan),
            "mood_stability_plan": from_json_text(
                item.mood_stability_plan
            ),
            "warning_signs": from_json_text(item.warning_signs),
            "doctor_suggestion": item.doctor_suggestion,
            "note": item.note,
            "created_at": item.created_at.strftime("%d %b %Y, %I:%M %p")
        })

    return jsonify(result), 200