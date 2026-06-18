import { useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { useNavigate } from "react-router-dom";
import "../styles/Page.css";

const DailyLog = () => {
  const navigate = useNavigate();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [formData, setFormData] = useState({
    mood: "",
    sleep_hours: "",
    energy_level: "",
    stress_level: "",
    notes: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      const res = await API.post("/daily-log", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      alert(res.data.message);

      setFormData({
        mood: "",
        sleep_hours: "",
        energy_level: "",
        stress_level: "",
        notes: "",
      });
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save log");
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
          <span className="page-badge">📝 Daily Wellness Log</span>

          <h1>Add Daily Mental Health Log</h1>

          <p>
            Record your mood, sleep, energy, stress and thoughts. These daily
            logs help AI understand your emotional patterns more accurately.
          </p>
        </div>

        <div className="page-card">
          <form onSubmit={handleSubmit} className="form-grid">
            <div className="input-group">
              <label>Mood</label>

              <select
                name="mood"
                value={formData.mood}
                onChange={handleChange}
                required
              >
                <option value="">Select Mood</option>
                <option value="Happy">😊 Happy</option>
                <option value="Neutral">😐 Neutral</option>
                <option value="Sad">😔 Sad</option>
                <option value="Anxious">😟 Anxious</option>
                <option value="Irritated">😠 Irritated</option>
                <option value="Depressed">💙 Depressed</option>
                <option value="Excited">🤩 Excited</option>
                <option value="Energetic">⚡ Energetic</option>
                <option value="Angry">😡 Angry</option>
                <option value="Stressed">😣 Stressed</option>
              </select>
            </div>

            <div className="two-column-grid">
              <div className="input-group">
                <label>Sleep Hours</label>

                <input
                  type="number"
                  name="sleep_hours"
                  min="0"
                  max="24"
                  placeholder="Example: 7"
                  value={formData.sleep_hours}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="input-group">
                <label>Energy Level</label>

                <input
                  type="number"
                  name="energy_level"
                  min="1"
                  max="10"
                  placeholder="1 to 10"
                  value={formData.energy_level}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label>Stress Level</label>

              <input
                type="number"
                name="stress_level"
                min="1"
                max="10"
                placeholder="1 to 10"
                value={formData.stress_level}
                onChange={handleChange}
                required
              />
            </div>

            <div className="input-group">
              <label>Notes</label>

              <textarea
                name="notes"
                placeholder="Write your thoughts, routine, feelings or anything important..."
                value={formData.notes}
                onChange={handleChange}
              />
            </div>

            <div className="action-row">
              <button type="submit" className="primary-action">
                Save Log
              </button>

              <button
                type="button"
                className="secondary-action"
                onClick={() => navigate("/dashboard")}
              >
                Back to Dashboard
              </button>
            </div>
          </form>
        </div>

        <div className="page-info-grid">
          <div className="info-card">
            <h3>Why daily logs?</h3>
            <p>
              Daily logs improve weekly reports, AI prediction and mood trend
              tracking.
            </p>
          </div>

          <div className="info-card">
            <h3>Quick tip</h3>
            <p>
              Try logging at the same time every day for more consistent results.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyLog;