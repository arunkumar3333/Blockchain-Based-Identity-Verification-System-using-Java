import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { blockchainAPI } from '../api/api';
import { FaLink, FaCheckCircle, FaTimesCircle, FaCube } from 'react-icons/fa';

const BlockchainPage = () => {
  const [chain, setChain] = useState([]);
  const [chainValid, setChainValid] = useState(null);
  const [loading, setLoading] = useState(true);
  const [validating, setValidating] = useState(false);

  useEffect(() => {
    fetchChain();
  }, []);

  const fetchChain = async () => {
    try {
      const res = await blockchainAPI.getChain();
      setChain(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load blockchain');
    } finally {
      setLoading(false);
    }
  };

  const handleValidate = async () => {
    setValidating(true);
    try {
      const res = await blockchainAPI.validateChain();
      const valid = res.data.data.chainValid;
      setChainValid(valid);
      valid
        ? toast.success('Blockchain integrity verified ✓')
        : toast.error('Blockchain integrity compromised!');
    } catch (err) {
      toast.error('Validation failed');
    } finally {
      setValidating(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen" role="status">
        <div className="spinner"></div>
        <p>Loading blockchain ledger...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <FaLink className="page-icon" />
        <div>
          <h1>Blockchain Ledger</h1>
          <p className="subtitle">{chain.length} blocks in the chain</p>
        </div>
        <button
          onClick={handleValidate}
          className="btn-primary ml-auto"
          disabled={validating}
          aria-label="Validate blockchain integrity"
        >
          {validating ? <span className="spinner-sm"></span> : 'Validate Chain'}
        </button>
      </div>

      {chainValid !== null && (
        <div className={`alert ${chainValid ? 'alert-success' : 'alert-danger'}`} role="alert">
          {chainValid
            ? <><FaCheckCircle /> Blockchain integrity is intact — all hashes verified.</>
            : <><FaTimesCircle /> Blockchain integrity compromised — tampering detected!</>}
        </div>
      )}

      <div className="blockchain-chain" aria-label="Blockchain blocks">
        {chain.map((block, idx) => (
          <article key={block.id} className={`block-card ${block.isGenesis ? 'block-genesis' : ''}`}
            aria-label={`Block ${block.blockIndex}`}>
            <div className="block-header">
              <FaCube className="block-icon" />
              <span className="block-index">
                {block.isGenesis ? 'Genesis Block' : `Block #${block.blockIndex}`}
              </span>
              <span className="block-time">
                {new Date(block.timestamp).toLocaleString()}
              </span>
            </div>

            <dl className="block-details">
              <dt>Block Hash</dt>
              <dd className="hash-display">{block.blockHash}</dd>
              <dt>Previous Hash</dt>
              <dd className="hash-display">{block.previousHash}</dd>
              <dt>Credential Hash</dt>
              <dd className="hash-display">{block.credentialHash}</dd>
              <dt>Nonce</dt>
              <dd>{block.nonce}</dd>
              <dt>Merkle Root</dt>
              <dd className="hash-display">{block.merkleRoot}</dd>
            </dl>

            {idx < chain.length - 1 && (
              <div className="chain-link" aria-hidden="true">↓</div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
};

export default BlockchainPage;
