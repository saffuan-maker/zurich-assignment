'use client';

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Image from 'next/image';
import { AppDispatch, RootState } from '@/store/store';
import { setCustomers, setLoading, setError } from '@/store/slices/customerSlice';

export function CustomerList() {
  const dispatch = useDispatch<AppDispatch>();
  const { customers, loading, error } = useSelector((state: RootState) => state.customer);

  useEffect(() => {
    if (customers.length > 0) return; // already loaded
    dispatch(setLoading(true));
    fetch('/api/customers')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch customers');
        return res.json();
      })
      .then((data) => {
        dispatch(setCustomers(data));
      })
      .catch((err) => {
        dispatch(setError(err.message));
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  }, [dispatch, customers.length]);

  if (loading) {
    return (
      <div style={{ color: '#555', padding: '2rem 0' }}>Loading customers...</div>
    );
  }

  if (error) {
    return (
      <div style={{ color: '#ef4444', padding: '1rem 0' }}>Error: {error}</div>
    );
  }

  if (customers.length === 0) {
    return (
      <p style={{ color: '#888' }}>
        No customers found. Use the{' '}
        <a href="http://localhost:3001/api" target="_blank" rel="noreferrer">
          Swagger UI
        </a>{' '}
        to add data.
      </p>
    );
  }

  const totalPremium = customers.reduce((sum, c) => sum + Number(c.premiumPaid), 0);
  const activePlans = customers.filter((c) => Number(c.premiumPaid) > 0).length;

  return (
    <>
      {/* Summary cards — driven by Redux state */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {[
          { label: 'Total Customers', value: customers.length },
          { label: 'Total Premiums (RM)', value: totalPremium.toFixed(2) },
          { label: 'Active Plans', value: activePlans },
        ].map((card) => (
          <div
            key={card.label}
            style={{
              background: '#003c8a',
              color: '#fff',
              borderRadius: '10px',
              padding: '1.25rem 2rem',
              flex: '1 1 150px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '2rem', fontWeight: 700 }}>{card.value}</div>
            <div style={{ fontSize: '0.875rem', marginTop: '0.25rem', opacity: 0.85 }}>
              {card.label}
            </div>
          </div>
        ))}
      </div>

      <h2 style={{ marginBottom: '1rem' }}>
        Recent Customers{' '}
        <span style={{ fontSize: '0.75rem', color: '#888', fontWeight: 400 }}>
          (state from Redux store · {customers.length} records)
        </span>
      </h2>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))',
          gap: '1rem',
        }}
      >
        {customers.map((c) => (
          <div
            key={c.id}
            style={{
              background: '#fff',
              borderRadius: '10px',
              padding: '1.25rem',
              boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
              display: 'flex',
              gap: '1rem',
              alignItems: 'flex-start',
            }}
          >
            {c.photo && (
              <Image
                src={c.photo}
                alt={`${c.firstName} ${c.lastName}`}
                width={48}
                height={48}
                style={{ borderRadius: '50%' }}
              />
            )}
            <div>
              <div style={{ fontWeight: 600 }}>
                {c.firstName} {c.lastName}
              </div>
              <div style={{ color: '#666', fontSize: '0.8rem' }}>{c.email}</div>
              <div style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>
                Plan {c.productId} · {c.location}
              </div>
              <div style={{ fontWeight: 700, color: '#003c8a', marginTop: '0.4rem' }}>
                RM {Number(c.premiumPaid).toFixed(2)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
