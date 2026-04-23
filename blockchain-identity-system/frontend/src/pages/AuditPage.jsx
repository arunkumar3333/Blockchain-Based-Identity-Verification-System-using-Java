import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { adminAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { FaClipboardList } from 'react-icons/fa';

const RESULT_COLORS = {
  SUCCESS: 'status-verified',
  FAILED: 'status-rejected',
  TAMPERED: 'status-suspended',
};

const AuditPage = () => {
  const { isAdmin } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await adminAPI.getAuditLogs();
      setLogs(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  const filtered = filter
    ? logs.filter(
        (l) =>
          l.action.toLowerCase().includes(filter.toLowerCase()) ||
          l.performedBy.toLowerCase().includes(filter.toLowerCase()) ||
          l.result.toLowerCase().includes(filter.toLowerCase())
      )
    : logs;

  if (loading) {
    return (
      <div className="loading-screen" role="status">
        <div className="spinner"></div>
        <p>Loading audit trail...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <FaClipboardList className="page-icon" />
        <div>
          <h1>Audit Trail</h1>
          <p className="subtitle">{logs.length} total events recorded</p>
        </div>
      </div>

      <div className="card">
        <div className="table-toolbar">
          <input
            type="search"
            placeholder="Filter by action, user, or result..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="search-input"
            aria-label="Filter audit logs"
          />
          <span className="record-count">{filtered.length} records</span>
        </div>

        {filtered.length === 0 ? (
          <p className="empty-state">No audit logs found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table" aria-label="Audit log table">
              <thead>
                <tr>
                  <th scope="col">Timestamp</th>
                  <th scope="col">Action</th>
                  <th scope="col">Performed By</th>
                  <th scope="col">Target User</th>
                  <th scope="col">Result</th>
                  <th scope="col">Details</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((log) => (
                  <tr key={log.id}>
                    <td className="nowrap">{new Date(log.timestamp).toLocaleString()}</td>
                    <td><code>{log.action}</code></td>
                    <td>{log.performedBy}</td>
                    <td>{log.targetUserId || '—'}</td>
                    <td>
                      <span className={`status-badge ${RESULT_COLORS[log.result] || ''}`}>
                        {log.result}
                      </span>
                    </td>
                    <td className="details-cell">{log.details || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuditPage;
