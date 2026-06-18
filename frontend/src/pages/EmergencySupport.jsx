import { useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { useNavigate } from "react-router-dom";
import "../styles/Page.css";
import "../styles/EmergencySupport.css";

const EmergencySupport = () => {
  const navigate = useNavigate();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div>
      <Navbar onMenuClick={() => setIsSidebarOpen(true)} />

      <Sidebar
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />

      <div className="page-wrapper">
        <div className="emergency-hero">
          <span>🚨 Emergency Support</span>

          <h1>You Are Not Alone</h1>

          <p>
            If you feel unsafe, extremely stressed, emotionally overwhelmed or
            unable to cope, please reach out for help immediately.
          </p>
        </div>

        <div className="emergency-grid">
          <div className="emergency-card">
            <h2>Immediate Self-Care Steps</h2>

            <ul>
              <li>Take slow deep breaths for 5 minutes.</li>
              <li>Move to a safe and calm place.</li>
              <li>Drink water and sit comfortably.</li>
              <li>Call or message someone you trust.</li>
              <li>Avoid staying alone if you feel unsafe.</li>
            </ul>
          </div>

          <div className="emergency-card warning-card">
            <h2>When to Seek Help</h2>

            <ul>
              <li>If sadness or anxiety continues for many days.</li>
              <li>If sleep is highly disturbed.</li>
              <li>If mood changes are extreme.</li>
              <li>If you feel hopeless or unsafe.</li>
              <li>If daily life is affected badly.</li>
            </ul>
          </div>
        </div>

        <div className="emergency-contact-card">
          <h2>Important Note</h2>

          <p>
            MindTrack AI is an early awareness tool and not a replacement for
            medical diagnosis. For serious symptoms, consult a qualified mental
            health professional.
          </p>

          <button
            className="secondary-action"
            onClick={() => navigate("/dashboard")}
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmergencySupport;