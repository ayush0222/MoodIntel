import { Link } from "react-router-dom";
import "../styles/Sidebar.css";

const Sidebar = ({ isOpen, setIsOpen }) => {
  const closeSidebar = () => {
    setIsOpen(false);
  };

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={closeSidebar}></div>}

      <aside className={`slide-sidebar ${isOpen ? "show" : ""}`}>
        <div className="slide-sidebar-header">
          <h2>MoodIntel</h2>
          <button onClick={closeSidebar}>✕</button>
        </div>

        <Link onClick={closeSidebar} to="/dashboard">🏠 Dashboard</Link>
        <Link onClick={closeSidebar} to="/daily-log">📝 Daily Log</Link>
        <Link onClick={closeSidebar} to="/reports">📊 Reports</Link>
        <Link onClick={closeSidebar} to="/text-analysis">💬 Text Analysis</Link>
        <Link onClick={closeSidebar} to="/voice-analysis">🎤 Voice Analysis</Link>
        <Link onClick={closeSidebar} to="/video-analysis">🎥 Video Analysis</Link>
        <Link onClick={closeSidebar} to="/analysis-history">📈 Analysis History</Link>
        <Link onClick={closeSidebar} to="/personalized-care">🩺 Personalized Care</Link>
        <Link onClick={closeSidebar} to="/profile">👤 Profile</Link>
        <Link onClick={closeSidebar} to="/emergency-support">🚨 Emergency Support</Link>
        <Link onClick={closeSidebar} to="/bipolar-risk-report">🧠 Bipolar Risk Report</Link>
        <Link onClick={closeSidebar} to="/bipolar-care-plan">🩺 Bipolar Care Plan</Link>
        <Link onClick={closeSidebar} to="/bipolar-care-history">📜 Care History</Link>
      </aside>
    </>
  );
};

export default Sidebar;