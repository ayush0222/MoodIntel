import { useEffect, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "../styles/Page.css";
import "../styles/Profile.css";

const Profile = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [summary, setSummary] = useState(null);
  const [aiRisk, setAiRisk] = useState(null);
  const [photo, setPhoto] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    const fetchData = async () => {
      try {
        const profileRes = await API.get("/profile", { headers });
        setProfile(profileRes.data);
      } catch (error) {
        console.log("PROFILE ERROR =", error.response?.data || error);
      }

      try {
        const summaryRes = await API.get("/dashboard-summary", { headers });
        setSummary(summaryRes.data);
      } catch (error) {
        console.log("SUMMARY ERROR =", error.response?.data || error);
      }

      try {
        const aiRiskRes = await API.get("/ai-risk-prediction", { headers });
        setAiRisk(aiRiskRes.data);
      } catch (error) {
        console.log("AI RISK ERROR =", error.response?.data || error);
      }
    };

    fetchData();
  }, []);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      setPhoto(URL.createObjectURL(file));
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
          <span className="page-badge">👤 User Wellness Profile</span>

          <h1>My Profile</h1>

          <p>
            View your personal details, profile photo, wellness summary and AI
            mental health prediction.
          </p>
        </div>

        <div className="profile-layout">
          <div className="page-card profile-main-card">
            <div className="profile-photo-box">
              <img
                src={
                  photo ||
                  "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
                }
                alt="Profile"
                className="profile-photo"
              />

              <label className="upload-photo-btn">
                Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                />
              </label>
            </div>

            <div className="profile-info-list">
              <div>
                <span>Name</span>
                <h3>{profile?.name || "Loading..."}</h3>
              </div>

              <div>
                <span>Email</span>
                <h3>{profile?.email || "Loading..."}</h3>
              </div>

              <div>
                <span>Age</span>
                <h3>{profile?.age || "Not Added"}</h3>
              </div>

              <div>
                <span>Gender</span>
                <h3>{profile?.gender || "Not Added"}</h3>
              </div>

              <div>
                <span>Joined Date</span>
                <h3>{profile?.created_at || "Not Available"}</h3>
              </div>
            </div>
          </div>

          <div className="profile-stats-grid">
            <div className="profile-stat-card">
              <span>Total Logs</span>
              <h2>{summary?.total_logs || 0}</h2>
              <p>Daily wellness entries</p>
            </div>

            <div className="profile-stat-card">
              <span>Last Mood</span>
              <h2>{summary?.latest_mood || "No Data"}</h2>
              <p>Your latest recorded mood</p>
            </div>

            <div className="profile-stat-card">
              <span>Average Sleep</span>
              <h2>{summary?.average_sleep || 0} hrs</h2>
              <p>Based on recent logs</p>
            </div>

            <div className="profile-stat-card risk-card">
              <span>AI Risk Prediction</span>
              <h2>{aiRisk?.ai_risk_prediction || "N/A"}</h2>
              <p>Current AI-based mental health risk</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;