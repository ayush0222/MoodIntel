from flask import Blueprint, request, jsonify
from flask_jwt_extended import verify_jwt_in_request
from textblob import TextBlob
from deepface import DeepFace
from models.analysis_history import AnalysisHistory
from flask_jwt_extended import get_jwt_identity
from extensions import db

import os
import cv2

video_bp = Blueprint("video_bp", __name__)

UPLOAD_FOLDER = "uploads/video"


@video_bp.route("/analyze-video", methods=["POST", "OPTIONS"])
def analyze_video():

    if request.method == "OPTIONS":
        return jsonify({"status": "ok"}), 200

    try:

        verify_jwt_in_request()

        transcript = request.form.get(
            "transcript",
            ""
        )

        if "video" not in request.files:

            return jsonify({
                "message": "Video file is required"
            }), 400

        video = request.files["video"]

        os.makedirs(
            UPLOAD_FOLDER,
            exist_ok=True
        )

        file_path = os.path.join(
            UPLOAD_FOLDER,
            video.filename
        )

        video.save(file_path)

        # -----------------------
        # FACE DETECTION
        # -----------------------

        face_status = "No face detected"
        eye_status = "Eye status not detected"
        face_emotion = "Neutral"

        cap = cv2.VideoCapture(file_path)

        face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades +
            "haarcascade_frontalface_default.xml"
        )

        eye_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades +
            "haarcascade_eye.xml"
        )

        face_count = 0
        eye_count = 0

        frame_number = 0
        saved_frame = None

        while True:

            ret, frame = cap.read()

            if not ret:
                break

            frame_number += 1

            if frame_number % 20 != 0:
                continue

            gray = cv2.cvtColor(
                frame,
                cv2.COLOR_BGR2GRAY
            )

            faces = face_cascade.detectMultiScale(
                gray,
                scaleFactor=1.1,
                minNeighbors=5
            )

            if len(faces) > 0:

                face_count += 1
                saved_frame = frame

                for (x, y, w, h) in faces:

                    roi_gray = gray[
                        y:y+h,
                        x:x+w
                    ]

                    eyes = eye_cascade.detectMultiScale(
                        roi_gray
                    )

                    if len(eyes) > 0:
                        eye_count += 1

        cap.release()

        # -----------------------
        # FACE STATUS
        # -----------------------

        if face_count > 0:
            face_status = "Face detected successfully"

        if eye_count > 0:
            eye_status = "Eyes appear open"

        elif face_count > 0:
            eye_status = "Eyes not clearly detected"

        # -----------------------
        # DEEPFACE EMOTION
        # -----------------------

        try:

            if saved_frame is not None:

                analysis = DeepFace.analyze(
                    img_path=saved_frame,
                    actions=["emotion"],
                    enforce_detection=False
                )

                if isinstance(
                    analysis,
                    list
                ):
                    analysis = analysis[0]

                face_emotion = analysis[
                    "dominant_emotion"
                ]

        except Exception as e:

            print(
                "DEEPFACE ERROR =",
                e
            )

            face_emotion = "Not detected"

        # -----------------------
        # TEXT ANALYSIS
        # -----------------------

        text = transcript.lower()

        polarity = 0

        if transcript.strip():

            blob = TextBlob(
                transcript
            )

            polarity = (
                blob.sentiment.polarity
            )

        if (
            "sad" in text
            or "depressed" in text
            or "hopeless" in text
            or polarity < -0.3
        ):

            voice_mood = "Depressed"
            risk = "High Risk"

        elif (
            "stress" in text
            or "stressed" in text
            or "anxious" in text
            or "worried" in text
            or polarity < 0
        ):

            voice_mood = "Anxious"
            risk = "Moderate Risk"

        elif (
            "happy" in text
            or "good" in text
            or "excited" in text
            or polarity > 0.3
        ):

            voice_mood = "Happy"
            risk = "Low Risk"

        else:

            voice_mood = "Neutral"
            risk = "Low Risk"

        # -----------------------
        # FACE + VOICE COMBINED
        # -----------------------

        if face_emotion in [
            "sad",
            "fear",
            "angry"
        ]:

            risk = "High Risk"

        elif face_emotion in [
            "happy",
            "surprise"
        ]:

            if risk != "High Risk":
                risk = "Low Risk"

        # -----------------------
        # SYMPTOMS
        # -----------------------

        if risk == "High Risk":

            symptoms = [
                "Sad expression detected",
                "Negative speech pattern",
                "Possible emotional distress",
                "Low mood indicators"
            ]

            treatment = [
                "Talk to trusted family member",
                "Maintain proper sleep",
                "Daily exercise",
                "Avoid isolation",
                "Consult mental health professional"
            ]

        elif risk == "Moderate Risk":

            symptoms = [
                "Stress indicators",
                "Possible anxiety",
                "Mood fluctuation"
            ]

            treatment = [
                "Breathing exercises",
                "Meditation",
                "Sleep hygiene",
                "Reduce stress triggers"
            ]

        else:

            symptoms = [
                "Stable mood pattern",
                "Healthy emotional signal"
            ]

            treatment = [
                "Continue healthy routine",
                "Exercise regularly",
                "Track mood daily"
            ]

        history = AnalysisHistory(
            user_id=get_jwt_identity(),
            analysis_type="Video",
            detected_mood=face_emotion,
            risk_level=risk,
            transcript=transcript
        )

        db.session.add(history)
        db.session.commit()

        return jsonify({

            "face_emotion":
                face_emotion,

            "voice_mood":
                voice_mood,

            "risk_level":
                risk,

            "face_status":
                face_status,

            "eye_status":
                eye_status,

            "voice_status":
                (
                    "Voice transcript detected"
                    if transcript.strip()
                    else "Voice not detected"
                ),

            "transcript":
                transcript,

            "polarity":
                round(
                    float(polarity),
                    4
                ),

            "symptoms":
                symptoms,

            "treatment":
                treatment

        }), 200

    except Exception as e:

        print(
            "VIDEO ERROR =",
            e
        )

        return jsonify({
            "message": "Video analysis failed",
            "error": str(e)
        }), 500