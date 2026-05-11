'use client';

import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store/store';
import { addClaim } from '@/store/slices/claimsSlice';

const CLAIM_TYPES = ['Medical', 'Accident', 'Property Damage', 'Travel', 'Other'];

const STATUS_COLORS: Record<string, string> = {
  pending: '#f59e0b',
  processing: '#3b82f6',
  approved: '#10b981',
  rejected: '#ef4444',
};

export function ClaimsForm({ userEmail }: { userEmail: string }) {
  const dispatch = useDispatch<AppDispatch>();
  const claims = useSelector((state: RootState) => state.claims.claims);
  const [type, setType] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [submittedClaim, setSubmittedClaim] = useState<{ id: string; type: string; amount: number; status: string; submittedAt: string } | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await fetch('/api/claims', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, description, amount: Number(amount), userEmail }),
    });

    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      dispatch(addClaim(data));
      setSubmittedClaim(data);
      setType('');
      setDescription('');
      setAmount('');
    } else {
      setError(data.error || 'Submission failed. Please try again.');
    }
  };

  return (
    <div>
      {submittedClaim && (
        <div
          style={{
            background: '#ecfdf5',
            border: '1px solid #10b981',
            borderRadius: '8px',
            padding: '1rem 1.5rem',
            marginBottom: '1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <strong style={{ color: '#065f46' }}>Claim submitted!</strong>
            <br />
            <span style={{ fontSize: '0.875rem', color: '#555' }}>
              Reference: <code>{submittedClaim.id.slice(0, 8).toUpperCase()}</code> ·{' '}
              <span
                style={{
                  color: STATUS_COLORS[submittedClaim.status] ?? '#555',
                  fontWeight: 600,
                  textTransform: 'capitalize',
                }}
              >
                {submittedClaim.status}
              </span>
            </span>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        style={{
          maxWidth: '580px',
          background: '#fff',
          borderRadius: '10px',
          padding: '2rem',
          boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
        }}
      >
        {error && (
          <div
            style={{
              background: '#fef2f2',
              border: '1px solid #fca5a5',
              borderRadius: '6px',
              padding: '0.75rem 1rem',
              marginBottom: '1rem',
              color: '#b91c1c',
            }}
          >
            {error}
          </div>
        )}

        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>
            Claim Type
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: '6px',
              border: '1px solid #d1d5db',
              fontSize: '1rem',
            }}
          >
            <option value="">Select claim type...</option>
            {CLAIM_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>
            Claim Amount (RM)
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            min="0"
            step="0.01"
            placeholder="0.00"
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: '6px',
              border: '1px solid #d1d5db',
              fontSize: '1rem',
            }}
          />
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            rows={4}
            placeholder="Describe the incident and your claim..."
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: '6px',
              border: '1px solid #d1d5db',
              fontSize: '1rem',
              resize: 'vertical',
            }}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            background: loading ? '#93c5fd' : '#003c8a',
            color: '#fff',
            border: 'none',
            padding: '0.875rem',
            borderRadius: '6px',
            fontSize: '1rem',
            fontWeight: 600,
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'background 0.2s',
          }}
        >
          {loading ? 'Submitting...' : 'Submit Claim'}
        </button>
      </form>

      {/* Claims history — read from Redux store via useSelector */}
      {claims.length > 0 && (
        <div style={{ marginTop: '2.5rem', maxWidth: '580px' }}>
          <h2 style={{ marginBottom: '1rem' }}>
            Claims History{' '}
            <span style={{ fontSize: '0.75rem', color: '#888', fontWeight: 400 }}>
              (state from Redux store · {claims.length} record{claims.length !== 1 ? 's' : ''})
            </span>
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {claims.map((claim) => (
              <div
                key={claim.id}
                style={{
                  background: '#fff',
                  borderRadius: '8px',
                  padding: '1rem 1.25rem',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{claim.type}</div>
                  <div style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.2rem' }}>
                    Ref: <code>{claim.id.slice(0, 8).toUpperCase()}</code> ·{' '}
                    {new Date(claim.submittedAt).toLocaleDateString()}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, color: '#003c8a' }}>
                    RM {Number(claim.amount).toFixed(2)}
                  </div>
                  <div
                    style={{
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      textTransform: 'capitalize',
                      color: STATUS_COLORS[claim.status] ?? '#555',
                    }}
                  >
                    {claim.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
