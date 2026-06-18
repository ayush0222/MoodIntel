from flask import Blueprint, send_file, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from models.daily_log import DailyLog
from models.analysis_history import AnalysisHistory
import os

pdf_bp = Blueprint("pdf_bp", __name__)

@pdf_bp.route("/download-ai-report", methods=["GET"])
@jwt_required()
def download_ai_report():
    user_id = get_jwt_identity()

    logs = DailyLog.query.filter_by(user_id=user_id).all()
    history = AnalysisHistory.query.filter_by(user_id=user_id).all()

    os.makedirs("reports", exist_ok=True)
    file_path = f"reports/ai_report_user_{user_id}.pdf"

    pdf = canvas.Canvas(file_path, pagesize=A4)

    pdf.drawString(80, 800, "MoodIntel - Mental Health Report")
    pdf.drawString(80, 770, f"Total Daily Logs: {len(logs)}")
    pdf.drawString(80, 745, f"Total AI Analysis Records: {len(history)}")

    y = 710
    pdf.drawString(80, y, "Recent AI Analysis:")
    y -= 25

    for item in history[-8:]:
        pdf.drawString(
            80,
            y,
            f"{item.analysis_type} | {item.detected_mood} | {item.risk_level}"
        )
        y -= 22

        if y < 80:
            pdf.showPage()
            y = 800

    pdf.save()

    return send_file(file_path, as_attachment=True)