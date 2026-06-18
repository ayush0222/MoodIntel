import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score



# Required Columns
features = [
    "Growing_Stress",
    "Changes_Habits",
    "Mood_Swings",
    "Coping_Struggles",
    "Work_Interest",
    "Social_Weakness"
]
target = "treatment"

# Dataset Load
df = pd.read_csv("../../datasets/mental_health.csv")
df = df[features + [target]]

print("===== ORIGINAL VALUES =====")

for col in features:
    print(col)
    print(df[col].unique())
    print("----------------")
    
# Encode
encoders = {}

for col in df.columns:

    le = LabelEncoder()

    df[col] = le.fit_transform(df[col])

    encoders[col] = le



X = df[features]
y = df[target]

# Split
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42
)

# Model
model = RandomForestClassifier()

model.fit(X_train, y_train)

pred = model.predict(X_test)

print(
    "Accuracy:",
    accuracy_score(y_test, pred)
)

# Save Model
joblib.dump(
    model,
    "../ml_models/risk_model.pkl"
)

joblib.dump(
    encoders,
    "../ml_models/encoders.pkl"
)

print("Model Saved Successfully")