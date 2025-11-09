import React from 'react';
import { useAuth } from '../context/AuthContext';
import StudentDashboard from '../components/StudentDashboard';
import DeanDashboard from '../components/DeanDashboard';
import CompanyDashboard from '../components/CompanyDashboard';
import AdvisorDashboard from '../components/AdvisorDashboard';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    return <div className="loading">Loading...</div>;
  }

  // Render the appropriate dashboard based on user role
  const renderDashboard = () => {
    switch (user.role) {
      case 'student':
        return <StudentDashboard />;
      case 'dean':
        return <DeanDashboard />;
      case 'company-admin':
        return <CompanyDashboard />;
      case 'advisor':
        return <AdvisorDashboard />;
      default:
        return <div>Invalid user role</div>;
    }
  };

  return (
    <div className="dashboard-wrapper">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Internship Management System</h1>
          <div className="header-right">
            <span className="user-info">
              {user.fullName} ({user.role})
            </span>
            <button onClick={handleLogout} className="btn-logout">
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        {renderDashboard()}
      </main>
    </div>
  );
};

export default Dashboard;
