'use client';

import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { addApplication } from '@/store/slices/applicationsSlice';
import type { AppDispatch } from '@/store/store';

const PLANS = [
  {
    id: 4000,
    name: 'Basic Coverage',
    price: 150,
    badge: 'Standard',
    features: [
      'Medical coverage up to RM 50,000',
      'Accident protection',
      'Personal liability cover',
      '24/7 emergency helpline',
    ],
  },
  {
    id: 5000,
    name: 'Premium Coverage',
    price: 300,
    badge: 'Recommended',
    features: [
      'Medical coverage up to RM 200,000',
      'Accident & total disability protection',
      'Family coverage (spouse + 2 children)',
      'Overseas travel insurance',
      '24/7 emergency helpline',
      'Annual health screening',
    ],
  },
];

export function InsuranceForm({ userEmail, userName }: { userEmail: string; userName: string }) {
  const dispatch = useDispatch<AppDispatch>();
  const [selectedPlan, setSelectedPlan] = useState<number | null>(null);
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan || !location) return;
    setError('');
    setLoading(true);

    const res = await fetch('/api/insurance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: selectedPlan, location }),
    });

    setLoading(false);
    if (res.ok) {
      const data = await res.json();
      
      // Get plan name
      const planName = PLANS.find(p => p.id === selectedPlan)?.name || `Product ${selectedPlan}`;
      
      // Dispatch to Redux
      dispatch(addApplication({
        id: data.id,
        productId: selectedPlan,
        productName: planName,
        location,
        applicantEmail: userEmail,
        applicantName: userName,
        status: 'pending_review',
        submittedAt: data.submittedAt,
      }));
      
      setSubmitted(true);
    } else {
      const data = await res.json();
      setError(data.error || 'Submission failed. Please try again.');
    }
  };

  if (submitted) {
    return (
      <div
        style={{
          maxWidth: '500px',
          background: '#ecfdf5',
          border: '1px solid #10b981',
          borderRadius: '10px',
          padding: '2rem',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
        <h2 style={{ color: '#065f46' }}>Application Submitted!</h2>
        <p style={{ color: '#555', marginTop: '0.5rem' }}>
          Thank you, {userName}. Your insurance application is under review. Our team will contact
          you at <strong>{userEmail}</strong> within 2 business days.
        </p>
        <button
          onClick={() => { setSubmitted(false); setSelectedPlan(null); setLocation(''); }}
          style={{
            marginTop: '1.5rem',
            background: '#003c8a',
            color: '#fff',
            border: 'none',
            padding: '0.75rem 1.5rem',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 600,
          }}
        >
          Apply for Another Plan
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* Plan cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '1rem',
          marginBottom: '2rem',
        }}
      >
        {PLANS.map((plan) => {
          const isSelected = selectedPlan === plan.id;
          return (
            <div
              key={plan.id}
              onClick={() => setSelectedPlan(plan.id)}
              style={{
                border: `2px solid ${isSelected ? '#003c8a' : '#e5e7eb'}`,
                borderRadius: '10px',
                padding: '1.5rem',
                cursor: 'pointer',
                background: isSelected ? '#eff6ff' : '#fff',
                boxShadow: isSelected ? '0 0 0 3px rgba(0,60,138,0.15)' : '0 1px 4px rgba(0,0,0,0.06)',
                transition: 'all 0.2s',
                position: 'relative',
              }}
            >
              {plan.badge === 'Recommended' && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-12px',
                    right: '1rem',
                    background: '#003c8a',
                    color: '#fff',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    padding: '0.2rem 0.7rem',
                    borderRadius: '99px',
                  }}
                >
                  Recommended
                </span>
              )}
              <h3 style={{ color: '#003c8a', marginBottom: '0.5rem' }}>{plan.name}</h3>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '1rem' }}>
                RM {plan.price}
                <span style={{ fontSize: '0.9rem', fontWeight: 400, color: '#888' }}>/month</span>
              </div>
              <ul style={{ listStyle: 'none', paddingLeft: 0 }}>
                {plan.features.map((f) => (
                  <li key={f} style={{ padding: '0.25rem 0', color: '#444', fontSize: '0.9rem' }}>
                    ✓ {f}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Location selector */}
      <div style={{ marginBottom: '1.5rem' }}>
        <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>
          Your Location
        </label>
        <select
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          required
          style={{
            padding: '0.75rem 1rem',
            borderRadius: '6px',
            border: '1px solid #d1d5db',
            fontSize: '1rem',
            minWidth: '280px',
          }}
        >
          <option value="">Select location...</option>
          <option value="West Malaysia">West Malaysia</option>
          <option value="East Malaysia">East Malaysia</option>
        </select>
      </div>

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

      <button
        type="submit"
        disabled={!selectedPlan || !location || loading}
        style={{
          background: selectedPlan && location ? '#003c8a' : '#9ca3af',
          color: '#fff',
          border: 'none',
          padding: '0.875rem 2.5rem',
          borderRadius: '6px',
          fontSize: '1rem',
          fontWeight: 600,
          cursor: selectedPlan && location ? 'pointer' : 'not-allowed',
          transition: 'background 0.2s',
        }}
      >
        {loading ? 'Submitting...' : 'Apply for Insurance'}
      </button>
    </form>
  );
}
