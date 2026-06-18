import { useEffect, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { useNavigate } from "react-router-dom";
import "../styles/Page.css";
import "../styles/PersonalizedCare.css";

const PersonalizedCare = () => {
  const navigate = useNavigate();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [carePlan, setCarePlan] = useState(null);

  useEffect(() => {
    const fetchCarePlan = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await API.get("/personalized-care-plan", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setCarePlan(res.data);
      } catch (error) {
        alert(
          error.response?.data?.message ||
          "Care plan failed"
        );
      }
    };

    fetchCarePlan();
  }, []);

  return (
    <div>
      <Navbar onMenuClick={() => setIsSidebarOpen(true)} />

      <Sidebar
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />

      <div className="page-wrapper">
        <div className="page-hero">
          <span className="page-badge">🩺 Personalized Care Plan</span>

          <h1>AI Wellness & Self-Care Plan</h1>

          <p>
            Your care plan is generated from your latest mood, stress, sleep,
            energy and AI analysis results.
          </p>
        </div>

        {!carePlan ? (
          <div className="page-card">
            <p>Loading care plan...</p>
          </div>
        ) : (
          <>
            <div className="care-summary-grid">
              <div className="care-summary-card">
                <span>Current Mood</span>
                <h2>{carePlan.mood}</h2>
              </div>

              <div className="care-summary-card">
                <span>Risk Level</span>
                <h2>{carePlan.risk_level}</h2>
              </div>

              <div className="care-summary-card">
                <span>Sleep</span>
                <h2>{carePlan.sleep_hours || 0} hrs</h2>
              </div>

              <div className="care-summary-card">
                <span>Stress</span>
                <h2>{carePlan.stress_level || 0}/10</h2>
              </div>
            </div>

            <div className="care-layout">
              <div className="page-card care-card">
                <h2>Possible Symptoms</h2>

                <ul>
                  {carePlan.symptoms?.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="page-card care-card">
                <h2>Today’s Self-Care Tasks</h2>

                <ul>
                  {carePlan.daily_tasks?.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="page-card care-card">
                <h2>Weekly Goals</h2>

                <ul>
                  {carePlan.weekly_goals?.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="page-card care-card">
                <h2>Care Tips</h2>

                <ul>
                  {carePlan.care_tips?.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="care-note-card">
              <p>{carePlan.note}</p>

              <button
                className="secondary-action"
                onClick={() => navigate("/dashboard")}
              >
                Back to Dashboard
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PersonalizedCare;