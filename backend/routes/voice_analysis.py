from flask import Blueprint, request, jsonify
from textblob import TextBlob
from models.analysis_history import AnalysisHistory
from flask_jwt_extended import get_jwt_identity
from extensions import db

voice_bp = Blueprint("voice_bp", __name__)


@voice_bp.route("/analyze-live-speech", methods=["POST", "OPTIONS"])
def analyze_live_speech():

    if request.method == "OPTIONS":
        return jsonify({"status": "ok"}), 200

    try:
        from flask_jwt_extended import verify_jwt_in_request
        verify_jwt_in_request()

        data = request.get_json()
        transcript = data.get("transcript", "")

        if transcript.strip() == "":
            return jsonify({
                "message": "Please speak something first"
            }), 400

        blob = TextBlob(transcript)
        polarity = blob.sentiment.polarity

        text = transcript.lower()

        manic_words = [
            "very energetic",
            "too much energy",
            "not sleeping",
            "can't sleep",
            "fast",
            "excited",
            "unstoppable",
            "high energy"
        ]

        depressed_words = [
            "sad",
            "depressed",
            "hopeless",
            "lonely",
            "worthless",
            "tired",
            "cry",
            "low",
            "empty"
        ]

        anxious_words = [
            "stress",
            "stressed",
            "anxious",
            "worried",
            "panic",
            "fear",
            "nervous",
            "overthinking"
        ]

        if any(word in text for word in manic_words):
            mood = "Elevated / Possible Manic Pattern"
            risk = "Moderate Risk"

            symptoms = [
                "Very high energy",
                "Reduced sleep pattern",
                "Fast or excited thoughts",
                "Possible mood elevation"
            ]

            treatment = [
                "Maintain a fixed sleep schedule.",
                "Avoid overstimulation late at night.",
                "Reduce caffeine and screen time.",
                "Track mood and sleep daily.",
                "Consult a mental health professional if high energy continues with low sleep."
            ]

        elif polarity < -0.3 or any(word in text for word in depressed_words):
            mood = "Depressed"
            risk = "High Risk"

            symptoms = [
                "Sadness or low mood",
                "Negative thoughts",
                "Low motivation",
                "Possible emotional distress"
            ]

            treatment = [
                "Talk to a trusted person.",
                "Maintain regular sleep routine.",
                "Do light exercise or take a short walk.",
                "Write your thoughts in a journal.",
                "Consult a mental health professional if this continues."
            ]

        elif any(word in text for word in anxious_words) or polarity < 0:
            mood = "Anxious"
            risk = "Moderate Risk"

            symptoms = [
                "Stress or worry",
                "Restlessness",
                "Overthinking",
                "Emotional tension"
            ]

            treatment = [
                "Try deep breathing for 5 minutes.",
                "Take short breaks.",
                "Reduce caffeine.",
                "Practice meditation.",
                "Track stress daily."
            ]

        elif polarity > 0.3 or "happy" in text or "good" in text:
            mood = "Happy"
            risk = "Low Risk"

            symptoms = [
                "Positive emotional tone",
                "Stable mood"
            ]

            treatment = [
                "Continue healthy routine.",
                "Maintain sleep and exercise.",
                "Keep tracking mood daily."
            ]

        else:
            mood = "Neutral"
            risk = "Low Risk"

            symptoms = [
                "Stable or neutral emotional tone"
            ]

            treatment = [
                "Continue regular mood tracking.",
                "Maintain balanced routine."
            ]
        history = AnalysisHistory(
            user_id=get_jwt_identity(),
            analysis_type="Voice",
            detected_mood=mood,
            risk_level=risk,
            transcript=transcript
        )

        db.session.add(history)
        db.session.commit()
        

        return jsonify({
            "transcript": transcript,
            "detected_mood": mood,
            "risk_level": risk,
            "polarity": round(float(polarity), 4),
            "symptoms": symptoms,
            "treatment": treatment,
            "note": "This is an AI-based early awareness result, not a medical diagnosis."
        }), 200

    except Exception as e:
        return jsonify({
            "message": "Live speech analysis failed",
            "error": str(e)
        }), 500