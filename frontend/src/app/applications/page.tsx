'use client';

import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';

const PLAN_NAMES: Record<number, string> = {
  4000: 'Basic Coverage',
  5000: 'Premium Coverage',
};

export default function ApplicationsPage() {
  const applications = useSelector((state: RootState) => state.applications.applications);

  if (applications.length === 0) {
    return (
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        <h1 style={{ marginBottom: '0.25rem' }}>My Insurance Applications</h1>
        <p style={{ color: '#999', marginBottom: '2rem' }}>You have no pending applications.</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '0.25rem' }}>My Insurance Applications</h1>
      <p style={{ color: '#666', marginBottom: '2rem' }}>
        state from Redux store · {applications.length} application{applications.length !== 1 ? 's' : ''}
      </p>

      <div style={{ display: 'grid', gap: '1.5rem' }}>
        {applications.map((app) => (
          <div
            key={app.id}
            style={{
              border: '1px solid #ddd',
              borderRadius: '8px',
              padding: '1.5rem',
              background: '#f9f9f9',
            }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              <div>
                <p style={{ fontSize: '0.85rem', color: '#888', margin: '0 0 0.25rem 0' }}>
                  Applicant Name
                </p>
                <p style={{ fontSize: '1.1rem', fontWeight: '600', margin: 0 }}>
                  {app.applicantName}
                </p>

                <p style={{ fontSize: '0.85rem', color: '#888', margin: '1rem 0 0.25rem 0' }}>
                  Email
                </p>
                <p style={{ fontSize: '0.95rem', margin: 0 }}>{app.applicantEmail}</p>

                <p style={{ fontSize: '0.85rem', color: '#888', margin: '1rem 0 0.25rem 0' }}>
                  Coverage Plan
                </p>
                <p style={{ fontSize: '0.95rem', margin: 0 }}>
                  {PLAN_NAMES[app.productId] || `Product ${app.productId}`}
                </p>
              </div>

              <div>
                <p style={{ fontSize: '0.85rem', color: '#888', margin: '0 0 0.25rem 0' }}>
                  Location
                </p>
                <p style={{ fontSize: '0.95rem', margin: 0 }}>{app.location}</p>

                <p style={{ fontSize: '0.85rem', color: '#888', margin: '1rem 0 0.25rem 0' }}>
                  Status
                </p>
                <div
                  style={{
                    display: 'inline-block',
                    background:
                      app.status === 'pending_review'
                        ? '#fef3c7'
                        : app.status === 'approved'
                          ? '#d1fae5'
                          : '#fee2e2',
                    color:
                      app.status === 'pending_review'
                        ? '#92400e'
                        : app.status === 'approved'
                          ? '#065f46'
                          : '#7f1d1d',
                    padding: '0.4rem 0.8rem',
                    borderRadius: '4px',
                    fontSize: '0.85rem',
                    fontWeight: '600',
                  }}
                >
                  {app.status === 'pending_review' && '⏳ Pending Review'}
                  {app.status === 'approved' && '✅ Approved'}
                  {app.status === 'rejected' && '❌ Rejected'}
                </div>

                <p style={{ fontSize: '0.85rem', color: '#888', margin: '1rem 0 0.25rem 0' }}>
                  Submitted
                </p>
                <p style={{ fontSize: '0.9rem', margin: 0 }}>
                  {new Date(app.submittedAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
