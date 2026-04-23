import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { userAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { FaUser, FaIdCard, FaEnvelope, FaPhone, FaMapMarkerAlt } from 'react-icons/fa';

const ProfilePage = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const [profileRes, auditRes] = await Promise.all([
          userAPI.getProfile(),
          userAPI.getMyAuditLogs(),
        ]);
        setProfile(profileRes.data.data);
        setAuditLogs(auditRes.data.data || []);
      } catch (err) {
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="loading-screen" role="status">
        <div className="spinner"></div>
        <p>Loading profile...</p>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="page-container">
      <div className="page-header">
        <FaUser className="page-icon" />
        <div>
          <h1>My Profile</h1>
          <p className="subtitle">Your registered identity information</p>
        </div>
      </div>

      <div className="profile-grid">
        <section className="card" aria-labelledby="profile-info-heading">
          <h2 id="profile-info-heading">Personal Information</h2>
          <dl className="profile-details">
            <dt><FaUser /> Full Name</dt>
            <dd>{profile.fullName}</dd>

            <dt><FaEnvelope /> Email</dt>
            <dd>{profile.email}</dd>

            <dt><FaIdCard /> Document</dt>
            <dd>{profile.documentType}: {profile.documentId}</dd>

            <dt>Date of Birth</dt>
            <dd>{profile.dateOfBirth || '—'}</dd>

            <dt><FaPhone /> Phone</dt>
            <dd>{profile.phoneNumber || '—'}</dd>

            <dt><FaMapMarkerAlt /> Address</dt>
            <dd>{profile.address || '—'}</dd>

            <dt>Role</dt>
            <dd>
              <span className={`role-badge role-${profile.role.toLowerCase()}`}>
                {profile.role}
              </span>
            </dd>

            <dt>Account Status</dt>
            <dd>
              <span className={`status-badge status-${profile.status.toLowerCase()}`}>
                {profile.status}
              </span>
            </dd>

            <dt>Member Since</dt>
            <dd>{new Date(profile.createdAt).toLocaleDateString()}</dd>
          </dl>
        </section>

        <section className="card" aria-labelledby="my-activity-heading">
          <h2 id="my-activity-heading">My Recent Activity</h2>
          {auditLogs.length === 0 ? (
            <p className="empty-state">No activity recorded yet.</p>
          ) : (
            <ul className="audit-list" aria-label="Recent activity">
              {auditLogs.slice(0, 10).map((log) => (
                <li key={log.id} className="audit-item">
                  <div className="audit-action">
                    <code>{log.action}</code>
                    <span className={`status-badge status-${log.result === 'SUCCESS' ? 'verified' : 'rejected'}`}>
                      {log.result}
                    </span>
                  </div>
                  <span className="audit-time">
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                  {log.details && <p className="audit-details">{log.details}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};

export default ProfilePage;
