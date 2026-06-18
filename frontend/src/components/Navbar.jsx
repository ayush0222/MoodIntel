import { Link, useNavigate } from "react-router-dom";
import "../styles/Navbar.css";
import logo from "../assets/logo.png";

const Navbar = ({ onMenuClick }) => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="nav-left">
        {token && (
          <button className="navbar-menu-btn" onClick={onMenuClick}>
            ☰
          </button>
        )}
        <img
  src={logo}
  alt="MoodIntel"
  style={{
    width: "220px",
    height: "auto"
  }}
/>

        {/* <Link to="/" className="navbar-logo">
          MoodIntel
        </Link> */}
      </div>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <a href="/#about">About</a>
        <a href="/#features">Features</a>
        <a href="/#contact">Contact</a>

        {token ? (
  <>
    <Link to="/profile">Profile</Link>
    <button onClick={handleLogout} className="logout-btn">
      Logout
    </button>
  </>
) : (
  <>
    <Link to="/login">Login</Link>
    <Link to="/register" className="register-link">
      Register
    </Link>
  </>
)}
      </div>
    </nav>
  );
};

export default Navbar;