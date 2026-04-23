import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { adminAPI, credentialAPI } from '../api/api';
import {
  FaUsers, FaCheckCircle, FaTimesCircle, FaIdCard,
  FaUserClock, FaUserCheck, FaUserTimes, FaChevronDown, FaChevronUp
} from 'react-icons/fa';

const CREDENTIAL_TYPES = [
  'STUDENT_CERT', 'EMPLOYEE_ID', 'KYC', 'DIGITAL_ID', 'MEDICAL_RECORD'
];

// ── Reject Modal ──────────────────────────────────────────────────────────────
const RejectModal = ({ user, onConfirm, onCancel }) => {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reason.trim()) { setError('Reason is required'); return; }
    onConfirm(user.id, reason);
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="reject-title">
      <div className="modal">
        <h2 id="reject-title"><FaUserTimes style={{ color: 'var(--danger)', marginRight: 8 }} />
          Reject User
        </h2>
        <p className="modal-subtitle">Rejecting: <strong>{user.fullName}</strong> ({user.email})</p>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="rejectReason">Reason for rejection *</label>
            <textarea
              id="rejectReason"
              rows={3}
              value={reason}
              onChange={(e) => { setReason(e.target.value); setError(''); }}
              placeholder="e.g. Invalid document, incomplete information..."
              className={error ? 'input-error' : ''}
            />
            {error && <span className="error-text" role="alert">{error}</span>}
          </div>
          <div className="modal-actions">
            <button type="submit" className="btn-danger">Confirm Reject</button>
            <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ── Issue Credential Modal ────────────────────────────────────────────────────
const IssueModal = ({ user, onConfirm, onCancel }) => {
  const [form, setForm] = useState({
    credentialType: '', issuedBy: '', metadata: '', expiresAt: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.credentialType) errs.credentialType = 'Select a credential type';
    if (!form.issuedBy.trim()) errs.issuedBy = 'Issuing authority is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setLoading(true);
    await onConfirm(user.id, form);
    setLoading(false);
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="issue-title">
      <div className="modal">
        <h2 id="issue-title">
          <FaIdCard style={{ color: 'var(--primary-light)', marginRight: 8 }} />
          Issue Identity Credential
        </h2>
        <p className="modal-subtitle">Issuing to: <strong>{user.fullName}</strong> ({user.email})</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="credentialType">Credential Type *</label>
            <select
              id="credentialType"
              value={form.credentialType}
              onChange={(e) => setForm({ ...form, credentialType: e.target.value })}
              className={errors.credentialType ? 'input-error' : ''}
            >
              <option value="">— Select type —</option>
              {CREDENTIAL_TYPES.map((t) => (
                <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>
              ))}
            </select>
            {errors.credentialType && <span className="error-text" role="alert">{errors.credentialType}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="issuedBy">Issuing Authority *</label>
            <input
              id="issuedBy"
              type="text"
              value={form.issuedBy}
              onChange={(e) => setForm({ ...form, issuedBy: e.target.value })}
              placeholder="e.g. VTU University, Infosys HR"
              className={errors.issuedBy ? 'input-error' : ''}
            />
            {errors.issuedBy && <span className="error-text" role="alert">{errors.issuedBy}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="expiresAt">Expiry Date <span className="text-muted">(optional)</span></label>
            <input
              id="expiresAt"
              type="datetime-local"
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label htmlFor="metadata">Additional Notes <span className="text-muted">(optional)</span></label>
            <textarea
              id="metadata"
              rows={2}
              value={form.metadata}
              onChange={(e) => setForm({ ...form, metadata: e.target.value })}
              placeholder="e.g. Batch 2024, Employee ID: EMP001"
            />
          </div>

          <div className="modal-actions">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <span className="spinner-sm" /> : <><FaIdCard /> Issue on Blockchain</>}
            </button>
            <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ── User Row ──────────────────────────────────────────────────────────────────
const UserRow = ({ u, onApprove, onReject, onIssue }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <tr>
        <td>
          <button
            className="btn-icon expand-btn"
            onClick={() => setExpanded((v) => !v)}
            aria-label={expanded ? 'Collapse details' : 'Expand details'}
            title="View details"
          >
            {expanded ? <FaChevronUp /> : <FaChevronDown />}
          </button>
          {u.fullName}
        </td>
        <td>{u.email}</td>
        <td>
          <span className={`status-badge status-${u.status.toLowerCase()}`}>
            {u.status}
          </span>
        </td>
        <td>
          <span className={`role-badge role-${u.role.toLowerCase()}`}>{u.role}</span>
        </td>
        <td className="action-cell">
          {u.status === 'PENDING' && (
            <>
              <button onClick={() => onApprove(u)}
                className="btn-success btn-sm" aria-label={`Approve ${u.fullName}`}>
                <FaCheckCircle /> Approve
              </button>
              <button onClick={() => onReject(u)}
                className="btn-danger btn-sm" aria-label={`Reject ${u.fullName}`}>
                <FaTimesCircle /> Reject
              </button>
            </>
          )}
          {u.status === 'VERIFIED' && u.role === 'USER' && (
            <button onClick={() => onIssue(u)}
              className="btn-primary btn-sm" aria-label={`Issue credential to ${u.fullName}`}>
              <FaIdCard /> Issue Credential
            </button>
          )}
          {u.status === 'REJECTED' && (
            <span className="text-muted" style={{ fontSize: '0.8rem' }}>Rejected</span>
          )}
        </td>
      </tr>
      {expanded && (
        <tr className="expanded-row">
          <td colSpan={5}>
            <div className="user-detail-grid">
              <div><span className="detail-label">Phone</span> {u.phoneNumber || '—'}</div>
              <div><span className="detail-label">DOB</span> {u.dateOfBirth || '—'}</div>
              <div><span className="detail-label">Document</span>
                {u.documentType && u.documentId
                  ? `${u.documentType}: ${u.documentId}`
                  : 'Not provided'}
              </div>
              <div><span className="detail-label">Address</span> {u.address || '—'}</div>
              <div><span className="detail-label">Registered</span>
                {u.createdAt ? new Date(u.createdAt).toLocaleString() : '—'}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
};

// ── Main AdminPage ────────────────────────────────────────────────────────────
const AdminPage = () => {
  const [users, setUsers]               = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [activeTab, setActiveTab]       = useState('pending');
  const [loading, setLoading]           = useState(true);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [issueTarget, setIssueTarget]   = useState(null);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [allRes, pendingRes] = await Promise.all([
        adminAPI.getAllUsers(),
        adminAPI.getPendingUsers(),
      ]);
      setUsers(allRes.data.data || []);
      setPendingUsers(pendingRes.data.data || []);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (u) => {
    try {
      await adminAPI.approveUser(u.id);
      toast.success(`✅ ${u.fullName} approved successfully`);
      fetchData();
    } catch {
      toast.error('Failed to approve user');
    }
  };

  const handleRejectConfirm = async (userId, reason) => {
    try {
      await adminAPI.rejectUser(userId, reason);
      toast.success('User rejected');
      setRejectTarget(null);
      fetchData();
    } catch {
      toast.error('Failed to reject user');
    }
  };

  const handleIssueConfirm = async (userId, form) => {
    try {
      await credentialAPI.issue({
        userId,
        credentialType: form.credentialType,
        issuedBy: form.issuedBy,
        metadata: form.metadata || null,
        expiresAt: form.expiresAt || null,
      });
      toast.success('🔗 Credential issued and recorded on blockchain!');
      setIssueTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to issue credential');
    }
  };

  const displayUsers = activeTab === 'pending' ? pendingUsers : users;

  if (loading) {
    return (
      <div className="loading-screen" role="status">
        <div className="spinner" /><p>Loading admin panel...</p>
      </div>
    );
  }

  return (
    <div className="page-container">

      {/* Header */}
      <div className="page-header">
        <FaUsers className="page-icon" />
        <div>
          <h1>Admin Panel</h1>
          <p className="subtitle">Approve users and issue blockchain credentials</p>
        </div>
      </div>

      {/* Flow guide */}
      <div className="flow-guide">
        <div className="flow-step">
          <div className="flow-num">1</div>
          <div>
            <strong>User Registers</strong>
            <p>User signs up at /register</p>
          </div>
        </div>
        <div className="flow-arrow">→</div>
        <div className="flow-step">
          <div className="flow-num">2</div>
          <div>
            <strong>Admin Approves</strong>
            <p>Click Approve below</p>
          </div>
        </div>
        <div className="flow-arrow">→</div>
        <div className="flow-step">
          <div className="flow-num">3</div>
          <div>
            <strong>Issue Credential</strong>
            <p>Click Issue Credential</p>
          </div>
        </div>
        <div className="flow-arrow">→</div>
        <div className="flow-step">
          <div className="flow-num">4</div>
          <div>
            <strong>User Verifies</strong>
            <p>User copies hash → /verify</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="admin-stats">
        <div className="admin-stat-card">
          <FaUserClock style={{ color: 'var(--warning)' }} />
          <span>{pendingUsers.length}</span>
          <label>Pending</label>
        </div>
        <div className="admin-stat-card">
          <FaUserCheck style={{ color: 'var(--success)' }} />
          <span>{users.filter(u => u.status === 'VERIFIED').length}</span>
          <label>Verified</label>
        </div>
        <div className="admin-stat-card">
          <FaUserTimes style={{ color: 'var(--danger)' }} />
          <span>{users.filter(u => u.status === 'REJECTED').length}</span>
          <label>Rejected</label>
        </div>
        <div className="admin-stat-card">
          <FaUsers style={{ color: 'var(--info)' }} />
          <span>{users.length}</span>
          <label>Total Users</label>
        </div>
      </div>

      {/* Tabs */}
      <div className="tab-bar" role="tablist">
        <button role="tab" aria-selected={activeTab === 'pending'}
          className={`tab ${activeTab === 'pending' ? 'tab-active' : ''}`}
          onClick={() => setActiveTab('pending')}>
          <FaUserClock /> Pending Approvals
          {pendingUsers.length > 0 && (
            <span className="tab-badge">{pendingUsers.length}</span>
          )}
        </button>
        <button role="tab" aria-selected={activeTab === 'all'}
          className={`tab ${activeTab === 'all' ? 'tab-active' : ''}`}
          onClick={() => setActiveTab('all')}>
          <FaUsers /> All Users ({users.length})
        </button>
      </div>

      {/* Table */}
      <div className="card" role="tabpanel">
        {displayUsers.length === 0 ? (
          <div className="empty-state-card" style={{ padding: '2rem', textAlign: 'center' }}>
            <FaUserClock style={{ fontSize: '2.5rem', color: 'var(--border)', marginBottom: '0.5rem' }} />
            <p>{activeTab === 'pending' ? 'No pending approvals.' : 'No users found.'}</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table" aria-label="Users table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Email</th>
                  <th scope="col">Status</th>
                  <th scope="col">Role</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayUsers.map((u) => (
                  <UserRow
                    key={u.id}
                    u={u}
                    onApprove={handleApprove}
                    onReject={setRejectTarget}
                    onIssue={setIssueTarget}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      {rejectTarget && (
        <RejectModal
          user={rejectTarget}
          onConfirm={handleRejectConfirm}
          onCancel={() => setRejectTarget(null)}
        />
      )}
      {issueTarget && (
        <IssueModal
          user={issueTarget}
          onConfirm={handleIssueConfirm}
          onCancel={() => setIssueTarget(null)}
        />
      )}
    </div>
  );
};

export default AdminPage;
