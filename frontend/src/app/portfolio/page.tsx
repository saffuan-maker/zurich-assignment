import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001';

const PRODUCTS: Record<number, string> = {
  4000: 'Basic Coverage',
  5000: 'Premium Coverage',
};

async function getCustomers() {
  try {
    const res = await fetch(`${BACKEND_URL}/customers`, {
      headers: { 'x-user-role': 'user' },
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function PortfolioPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/');

  const customers = await getCustomers();
  const totalPremium: number = customers.reduce(
    (sum: number, c: { premiumPaid: number }) => sum + Number(c.premiumPaid),
    0,
  );

  return (
    <div>
      <h1 style={{ marginBottom: '0.25rem' }}>Insurance Portfolio</h1>
      <p style={{ color: '#555', marginBottom: '1.5rem' }}>
        Overview of all customer insurance holdings
      </p>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <div
          style={{
            background: '#003c8a',
            color: '#fff',
            borderRadius: '10px',
            padding: '1.25rem 2rem',
            flex: 1,
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '2rem', fontWeight: 700 }}>{customers.length}</div>
          <div>Total Customers</div>
        </div>
        <div
          style={{
            background: '#0055c4',
            color: '#fff',
            borderRadius: '10px',
            padding: '1.25rem 2rem',
            flex: 1,
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '2rem', fontWeight: 700 }}>RM {totalPremium.toFixed(2)}</div>
          <div>Total Premiums Collected</div>
        </div>
      </div>

      <div
        style={{
          background: '#fff',
          borderRadius: '10px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
          overflow: 'hidden',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ background: '#003c8a', color: '#fff' }}>
            <tr>
              {['Name', 'Email', 'Location', 'Plan', 'Premium Paid (RM)'].map((h) => (
                <th key={h} style={{ padding: '0.875rem 1rem', textAlign: 'left', fontWeight: 600 }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: '#888' }}>
                  No customers found. Seed data via Swagger at{' '}
                  <a href="http://localhost:3001/api" target="_blank" rel="noreferrer">
                    http://localhost:3001/api
                  </a>
                </td>
              </tr>
            ) : (
              customers.map(
                (
                  c: {
                    id: number;
                    firstName: string;
                    lastName: string;
                    email: string;
                    location: string;
                    productId: number;
                    premiumPaid: number;
                  },
                  i: number,
                ) => (
                  <tr key={c.id} style={{ background: i % 2 === 0 ? '#fff' : '#f8faff' }}>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 500 }}>
                      {c.firstName} {c.lastName}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', color: '#555', fontSize: '0.875rem' }}>
                      {c.email}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>{c.location}</td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      {PRODUCTS[c.productId] ?? c.productId}
                    </td>
                    <td
                      style={{ padding: '0.75rem 1rem', fontWeight: 600, textAlign: 'right' }}
                    >
                      {Number(c.premiumPaid).toFixed(2)}
                    </td>
                  </tr>
                ),
              )
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
