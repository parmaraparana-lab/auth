import { useNavigate } from "react-router-dom";

function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "U"
  );
}

function Dashboard({ user, onLogout }) {
  const navigate = useNavigate();

  function handleLogout() {
    onLogout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="page-wrapper">
      <div className="dashboard-card">
        <div className="dashboard-topbar">
          <div className="brand-inline">
            <div className="logo-mark small" aria-hidden="true">
              S
            </div>
            <span className="brand-title">SecureAuth</span>
          </div>
          <button
            type="button"
            className="btn btn-outline"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>

        <div className="welcome-section">
          <div className="avatar" aria-hidden="true">
            {getInitials(user?.fullName)}
          </div>
          <div>
            <h1>Welcome, {user?.fullName}!</h1>
            <p className="subtitle">You are successfully logged in.</p>
          </div>
        </div>

        <div className="info-box">
          <div className="info-row">
            <span className="info-label">Full Name</span>
            <span className="info-value">{user?.fullName}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Email Address</span>
            <span className="info-value">{user?.email}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
