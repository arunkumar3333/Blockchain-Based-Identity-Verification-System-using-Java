import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { credentialAPI } from '../api/api';
import { FaIdCard, FaTimesCircle, FaCopy, FaCheckCircle } from 'react-icons/fa';

const CredentialsPage = () => {
  const { user, isAuthority } = useAuth();
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedHash, setCopiedHash] = useState(null);

  useEffect(() => {
    fetchCredentials();
  }, []);

  const fetchCredentials = async () => {
    try {
      const res = await credentialAPI.getUserCredentials(user.userId);
      setCredentials(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async (credentialId) => {
    if (!window.confirm('Are you sure you want to revoke this credential? This cannot be undone.')) return;
    try {
      await credentialAPI.revoke(credentialId);
      toast.success('Credential revoked');
      fetchCredentials();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to revoke credential');
    }
  };

  const copyHash = (hash) => {
    navigator.clipboard.writeText(hash).then(() => {
      setCopiedHash(hash);
      toast.info('Hash copied to clipboard');
      setTimeout(() => setCopiedHash(null), 2000);
    });
  };

  if (loading) {
    return (
      <div className="loading-screen" role="status">
        <div className="spinner"></div>
        <p>Loading credentials...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <FaIdCard className="page-icon" />
        <div>
          <h1>My Identity Credentials</h1>
          <p className="subtitle">All credentials issued and recorded on the blockchain</p>
        </div>
      </div>

      {credentials.length === 0 ? (
        <div className="card empty-state-card">
          <FaIdCard className="empty-icon" />
          <h2>No Credentials Yet</h2>
          <p>Your identity credentials will appear here once issued by an authority.</p>
        </div>
      ) : (
        <div className="credentials-grid" role="list" aria-label="Identity credentials">
          {credentials.map((cred) => (
            <article key={cred.id} className="credential-card" role="listitem"
              aria-label={`${cred.credentialType} credential`}>
              <div className="cred-card-header">
                <h2>{cred.credentialType}</h2>
                <span className={`status-badge status-${cred.status.toLowerCase()}`}>
                  {cred.status}
                </span>
              </div>

              <dl className="cred-details">
                <dt>Issued By</dt>
                <dd>{cred.issuedBy}</dd>
                <dt>Block Index</dt>
                <dd>#{cred.blockIndex}</dd>
                <dt>Issued At</dt>
                <dd>{new Date(cred.issuedAt).toLocaleDateString()}</dd>
                {cred.expiresAt && (
                  <>
                    <dt>Expires</dt>
                    <dd>{new Date(cred.expiresAt).toLocaleDateString()}</dd>
                  </>
                )}
              </dl>

              <div className="cred-hash-section">
                <span className="hash-label">Credential Hash:</span>
                <div className="hash-row">
                  <code className="hash-value" title={cred.credentialHash}>
                    {cred.credentialHash.substring(0, 20)}...
                  </code>
                  <button
                    onClick={() => copyHash(cred.credentialHash)}
                    className="btn-icon"
                    aria-label="Copy credential hash"
                    title="Copy full hash"
                  >
                    {copiedHash === cred.credentialHash ? <FaCheckCircle /> : <FaCopy />}
                  </button>
                </div>
              </div>

              <div className="cred-actions">
                {isAuthority() && cred.status === 'ACTIVE' && (
                  <button
                    onClick={() => handleRevoke(cred.id)}
                    className="btn-danger btn-sm"
                    aria-label={`Revoke ${cred.credentialType} credential`}
                  >
                    <FaTimesCircle /> Revoke
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default CredentialsPage;
