from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from textblob import TextBlob

text_bp = Blueprint("text_bp", __name__)

@text_bp.route("/analyze-text", methods=["POST", "OPTIONS"])
def analyze_text():

    if request.method == "OPTIONS":
        return jsonify({"status": "ok"}), 200

    # JWT sirf POST ke liye check hoga
    from flask_jwt_extended import verify_jwt_in_request
    verify_jwt_in_request()

    data = request.get_json()

    text = data.get("text", "")

    if text.strip() == "":
        return jsonify({
            "message": "Text is required"
        }), 400

    blob = TextBlob(text)
    polarity = blob.sentiment.polarity

    if polarity > 0.3:
        mood = "Happy"
        risk = "Low Risk"
    elif polarity < -0.3:
        mood = "Depressed"
        risk = "High Risk"
    else:
        mood = "Neutral"
        risk = "Moderate Risk"

    return jsonify({
        "text": text,
        "polarity": polarity,
        "detected_mood": mood,
        "risk_level": risk
    }), 200