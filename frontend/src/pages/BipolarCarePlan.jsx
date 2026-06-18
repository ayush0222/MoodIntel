import { useEffect, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "../styles/Page.css";
import "../styles/BipolarCarePlan.css";

const BipolarCarePlan = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [plan, setPlan] = useState(null);

  useEffect(() => {
    const fetchCarePlan = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await API.get("/bipolar-care-plan", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setPlan(res.data);
      } catch (error) {
        alert(error.response?.data?.message || "Care plan failed");
      }
    };

    fetchCarePlan();
  }, []);

  const riskClass = (risk) => {
    if (!risk) return "care-low";
    if (risk.includes("High")) return "care-high";
    if (risk.includes("Moderate")) return "care-moderate";
    return "care-low";
  };

  const ListCard = ({ title, icon, items }) => (
    <div className="care-list-card">
      <h2>{icon} {title}</h2>

      <ul>
        {items?.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </div>
  );

  const saveCarePlan = async () => {
  try {
    const token = localStorage.getItem("token");

    if (!plan) {
      alert("No care plan available");
      return;
    }

    const res = await API.post(
      "/save-bipolar-care-plan",
      plan,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    alert(res.data.message);
  } catch (error) {
    alert(
      error.response?.data?.message ||
      "Care plan save failed"
    );
  }
};

  return (
    <div>
      <Navbar onMenuClick={() => setIsSidebarOpen(true)} />

      <Sidebar
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />

      <div className="page-wrapper">
        <div className="page-hero">
          <span className="page-badge">🩺 Personalized Bipolar Care</span>

          <h1>AI Personalized Bipolar Care Plan</h1>

          <p>
            This care plan is generated from your 30-day mood, sleep, stress,
            energy and AI analysis patterns.
          </p>
        </div>

        {!plan ? (
          <div className="page-card">
            <p>Loading personalized care plan...</p>
          </div>
        ) : (
          <>
            <div className={`care-risk-hero ${riskClass(plan.risk_level)}`}>
              <div>
                <span>Current Personalized Risk</span>
                <h1>{plan.risk_level}</h1>
                <p>Risk Score: {plan.risk_score}</p>
              </div>

              <div className="care-stats-box">
                <p>Total Logs: <b>{plan.stats?.total_logs}</b></p>
                <p>Low Sleep Days: <b>{plan.stats?.low_sleep_days}</b></p>
                <p>High Energy Days: <b>{plan.stats?.high_energy_days}</b></p>
                <p>Mood Changes: <b>{plan.stats?.mood_changes}</b></p>
              </div>
            </div>

            <div className="care-pattern-card">
              <h2>Detected Bipolar Pattern Signals</h2>

              <div className="pattern-tags">
                {plan.detected_patterns?.map((item, index) => (
                  <span key={index}>{item}</span>
                ))}
              </div>
            </div>

            <div className="care-grid">
              <ListCard
                title="Today’s Care Plan"
                icon="📅"
                items={plan.daily_care_plan}
              />

              <ListCard
                title="Personalized Care Strategy"
                icon="🧠"
                items={plan.care_strategy}
              />

              <ListCard
                title="15-Day Stability Strategy"
                icon="📊"
                items={plan.fifteen_day_strategy}
              />

              <ListCard
                title="30-Day Recovery Plan"
                icon="📈"
                items={plan.thirty_day_recovery_plan}
              />

              <ListCard
                title="Sleep Stabilization Plan"
                icon="😴"
                items={plan.sleep_plan}
              />

              <ListCard
                title="Mood Stability Plan"
                icon="⚖️"
                items={plan.mood_stability_plan}
              />

              <ListCard
                title="Warning Signs"
                icon="⚠️"
                items={plan.warning_signs}
              />
            </div>

            <div className="doctor-card">
              <h2>Doctor / Counselor Suggestion</h2>
              <p>{plan.doctor_suggestion}</p>
            </div>

            <div className="care-action-row">
  <button onClick={saveCarePlan}>
    💾 Save Care Plan
  </button>

  <button
    className="secondary-action"
    onClick={() => window.location.href = "/bipolar-care-history"}
  >
    📜 View Care History
  </button>
</div>

            <div className="care-note">
              <p>{plan.note}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default BipolarCarePlan;