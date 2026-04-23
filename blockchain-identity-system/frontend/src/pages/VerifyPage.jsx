import React, { useState } from 'react';
import { blockchainAPI } from '../api/api';
import { validateCredentialHash } from '../utils/validation';
import { useAuth } from '../context/AuthContext';
import { FaSearch, FaCheckCircle, FaTimesCircle, FaExclamationTriangle, FaShieldAlt } from 'react-icons/fa';

const VerifyPage = () => {
  const { user } = useAuth();
  const [hash, setHash] = useState('');
  const [hashError, setHashError] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleHashChange = (e) => {
    setHash(e.target.value);
    if (hashError) setHashError('');
    if (result) setResult(null);
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const err = validateCredentialHash(hash.trim());
    if (err) {
      setHashError(err);
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const res = await blockchainAPI.verify(hash.trim(), user?.email || 'public-portal');
      setResult(res.data.data);
    } catch (err) {
      setResult({
        valid: false,
        status: 'ERROR',
        message: err.response?.data?.message || 'Verification service unavailable',
      });
    } finally {
      setLoading(false);
    }
  };

  const getResultIcon = () => {
    if (!result) return null;
    if (result.valid) return <FaCheckCircle className="result-icon result-valid" />;
    if (result.status === 'TAMPERED') return <FaExclamationTriangle className="result-icon result-tampered" />;
    return <FaTimesCircle className="result-icon result-invalid" />;
  };

  const getResultClass = () => {
    if (!result) return '';
    if (result.valid) return 'result-card result-card-valid';
    if (result.status === 'TAMPERED') return 'result-card result-card-tampered';
    return 'result-card result-card-invalid';
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <FaShieldAlt className="page-icon" />
        <div>
          <h1>Verify Identity Credential</h1>
          <p className="subtitle">Enter a credential hash to verify its authenticity on the blockchain</p>
        </div>
      </div>

      <div className="verify-container">
        <div className="card">
          <form onSubmit={handleVerify} noValidate aria-label="Credential verification form">
            <div className="form-group">
              <label htmlFor="credHash">Credential Hash (SHA-256)</label>
              <div className="input-wrapper">
                <input
                  id="credHash"
                  type="text"
                  value={hash}
                  onChange={handleHashChange}
                  placeholder="Enter 64-character SHA-256 hash..."
                  className={`hash-input ${hashError ? 'input-error' : ''}`}
                  aria-describedby={hashError ? 'hash-error' : 'hash-hint'}
                  aria-invalid={!!hashError}
                  maxLength={64}
                  spellCheck={false}
                />
              </div>
              <span id="hash-hint" className="hint-text">
                {hash.length}/64 characters
              </span>
              {hashError && (
                <span id="hash-error" className="error-text" role="alert">{hashError}</span>
              )}
            </div>

            <button type="submit" className="btn-primary btn-full" disabled={loading}>
              {loading ? (
                <><span className="spinner-sm"></span> Verifying on Blockchain...</>
              ) : (
                <><FaSearch /> Verify Credential</>
              )}
            </button>
          </form>
        </div>

        {result && (
          <div className={getResultClass()} role="region" aria-live="polite" aria-label="Verification result">
            <div className="result-header">
              {getResultIcon()}
              <div>
                <h2>{result.valid ? 'Credential Verified ✓' : `Verification Failed: ${result.status}`}</h2>
                <p>{result.message}</p>
              </div>
            </div>

            {result.credential && result.credential.id && (
              <div className="result-details">
                <h3>Credential Details</h3>
                <dl className="detail-grid">
                  <dt>Type</dt>
                  <dd>{result.credential.credentialType}</dd>
                  <dt>Issued By</dt>
                  <dd>{result.credential.issuedBy}</dd>
                  <dt>Status</dt>
                  <dd>
                    <span className={`status-badge status-${result.credential.status?.toLowerCase()}`}>
                      {result.credential.status}
                    </span>
                  </dd>
                  <dt>Block Index</dt>
                  <dd>#{result.credential.blockIndex}</dd>
                  <dt>Issued At</dt>
                  <dd>{new Date(result.credential.issuedAt).toLocaleString()}</dd>
                  {result.credential.expiresAt && (
                    <>
                      <dt>Expires At</dt>
                      <dd>{new Date(result.credential.expiresAt).toLocaleString()}</dd>
                    </>
                  )}
                  <dt>Block Hash</dt>
                  <dd className="hash-display">{result.credential.blockHash}</dd>
                </dl>
              </div>
            )}
          </div>
        )}

        <div className="card info-card">
          <h3>How Verification Works</h3>
          <ol className="steps-list">
            <li>Enter the 64-character SHA-256 credential hash</li>
            <li>The system looks up the hash in the blockchain ledger</li>
            <li>The block's hash is recomputed and compared</li>
            <li>If hashes match → credential is valid and untampered</li>
            <li>If mismatch → credential has been tampered with</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default VerifyPage;
