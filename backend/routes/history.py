from flask import Blueprint, jsonify, request
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
from models.analysis_history import AnalysisHistory

history_bp = Blueprint("history_bp", __name__)

@history_bp.route("/analysis-history", methods=["GET", "OPTIONS"])
def get_analysis_history():

    if request.method == "OPTIONS":
        return jsonify({"status": "ok"}), 200

    try:
        verify_jwt_in_request()

        user_id = get_jwt_identity()

        history = AnalysisHistory.query.filter_by(
            user_id=user_id
        ).order_by(
            AnalysisHistory.created_at.desc()
        ).all()

        result = []

        for item in history:
            result.append({
                "id": item.id,
                "type": item.analysis_type,
                "mood": item.detected_mood,
                "risk": item.risk_level,
                "transcript": item.transcript,
                "date": str(item.created_at)
            })

        return jsonify(result), 200

    except Exception as e:
        print("HISTORY ERROR =", e)

        return jsonify({
            "message": "Analysis history failed",
            "error": str(e)
        }), 500