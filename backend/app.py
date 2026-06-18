from flask import Flask
from flask_cors import CORS

from extensions import db, jwt

app = Flask(__name__)

app.config.from_object("config")

db.init_app(app)
jwt.init_app(app)

CORS(
    app,
    resources={r"/*": {"origins": "*"}},
    supports_credentials=True
)

from models.user import User
from models.daily_log import DailyLog
from models.weekly_report import WeeklyReport
from routes.auth import auth_bp
from routes.daily_log import daily_bp
from routes.weekly_report import weekly_bp
from routes.ai_prediction import ai_bp
from routes.text_analysis import text_bp
from routes.voice_analysis import voice_bp
from routes.video_analysis import video_bp
from models.analysis_history import AnalysisHistory
from routes.history import history_bp
from routes.pdf_report import pdf_bp
from routes.personalized_care import care_bp
from routes.bipolar_risk import bipolar_bp
from routes.bipolar_care_plan import bipolar_care_bp
from models.bipolar_care_history import BipolarCareHistory
from routes.bipolar_care_history import bipolar_care_history_bp

app.register_blueprint(auth_bp)
app.register_blueprint(daily_bp)
app.register_blueprint(weekly_bp)
app.register_blueprint(ai_bp)
app.register_blueprint(text_bp)
app.register_blueprint(voice_bp)
app.register_blueprint(video_bp)
app.register_blueprint(history_bp)
app.register_blueprint(pdf_bp)
app.register_blueprint(care_bp)
app.register_blueprint(bipolar_bp)
app.register_blueprint(bipolar_care_bp)
app.register_blueprint(bipolar_care_history_bp)



@app.route("/")
def home():
    return {
        "message": "MoodIntel Backend Running"
    }

@app.route("/test-db")
def test_db():
    return {"status": "database connected"}

with app.app_context():
    db.create_all()

if __name__ == "__main__":
    app.run(debug=True)