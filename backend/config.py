# from urllib.parse import quote_plus
from datetime import timedelta

DB_USERNAME = "root"
DB_PASSWORD = "Decent!7280"
DB_HOST = "localhost"
DB_PORT = "3306"
DB_NAME = "BipolarDisorderDB"

SQLALCHEMY_DATABASE_URI = (
    f"mysql+pymysql://{DB_USERNAME}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
)

SQLALCHEMY_TRACK_MODIFICATIONS = False

JWT_SECRET_KEY = "mindtrack_ai_super_secret_key_for_jwt_authentication_2026"
JWT_ACCESS_TOKEN_EXPIRES = timedelta(days=7)