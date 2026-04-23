import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { credentialAPI, adminAPI } from '../api/api';
import { FaIdCard, FaCheckCircle, FaTimesCircle, FaUsers, FaLink, FaShieldAlt } from 'react-icons/fa';

const StatCard = ({ icon, label, value, color, to }) => (
  <Link to={to} className={`stat-card stat-${color}`} aria-label={`${label}: ${value}`}>
    <div className="stat-icon">{icon}</div>
    <div className="stat-info">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  </Link>
);

const DashboardPage = () => {
  const { user, isAdmin } = useAuth();
  const [credentials, setCredentials] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const credRes = await credentialAPI.getUserCredentials(user.userId);
        setCredentials(credRes.data.data || []);

        if (isAdmin()) {
          const pendingRes = await adminAPI.getPendingUsers();
          setPendingUsers(pendingRes.data.data || []);
        }
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.userId, isAdmin]);

  const activeCredentials = credentials.filter((c) => c.status === 'ACTIVE').length;
  const revokedCredentials = credentials.filter((c) => c.status === 'REVOKED').length;

  if (loading) {
    return (
      <div className="loading-screen" role="status" aria-live="polite">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <FaShieldAlt className="page-icon" />
        <div>
          <h1>Welcome, {user.fullName}</h1>
          <p className="subtitle">Blockchain Identity Verification Dashboard</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard icon={<FaIdCard />} label="Total Credentials" value={credentials.length}
          color="blue" to="/credentials" />
        <StatCard icon={<FaCheckCircle />} label="Active Credentials" value={activeCredentials}
          color="green" to="/credentials" />
        <StatCard icon={<FaTimesCircle />} label="Revoked" value={revokedCredentials}
          color="red" to="/credentials" />
        {isAdmin() && (
          <StatCard icon={<FaUsers />} label="Pending Approvals" value={pendingUsers.length}
            color="orange" to="/admin" />
        )}
      </div>

      <div className="dashboard-grid">
        <section className="card" aria-labelledby="recent-credentials-heading">
          <h2 id="recent-credentials-heading">Recent Credentials</h2>
          {credentials.length === 0 ? (
            <p className="empty-state">No credentials issued yet.</p>
          ) : (
            <ul className="credential-list" aria-label="Recent credentials">
              {credentials.slice(0, 5).map((cred) => (
                <li key={cred.id} className="credential-item">
                  <div className="cred-info">
                    <FaLink className="cred-icon" />
                    <div>
                      <strong>{cred.credentialType}</strong>
                      <span className="cred-issuer">Issued by: {cred.issuedBy}</span>
                    </div>
                  </div>
                  <span className={`status-badge status-${cred.status.toLowerCase()}`}>
                    {cred.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Link to="/credentials" className="btn-secondary mt-2">View All Credentials</Link>
        </section>

        <section className="card" aria-labelledby="quick-actions-heading">
          <h2 id="quick-actions-heading">Quick Actions</h2>
          <div className="quick-actions">
            <Link to="/verify" className="action-btn">
              <FaCheckCircle /> Verify a Credential
            </Link>
            <Link to="/credentials" className="action-btn">
              <FaIdCard /> My Credentials
            </Link>
            {isAdmin() && (
              <Link to="/admin" className="action-btn action-btn-warning">
                <FaUsers /> Manage Users ({pendingUsers.length} pending)
              </Link>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default DashboardPage;
