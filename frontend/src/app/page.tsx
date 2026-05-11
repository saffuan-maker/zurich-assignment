import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { SignInButton } from '@/components/SignInButton';

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (session) redirect('/dashboard');

  return (
    <div
      style={{
        textAlign: 'center',
        paddingTop: '6rem',
        paddingBottom: '4rem',
      }}
    >
      <div style={{ marginBottom: '1.5rem' }}>
        <span
          style={{
            fontSize: '3rem',
            fontWeight: 800,
            color: '#003c8a',
            letterSpacing: '-1px',
          }}
        >
          Zurich
        </span>
        <span style={{ fontSize: '3rem', fontWeight: 300, color: '#555', marginLeft: '0.5rem' }}>
          Insurance Portal
        </span>
      </div>

      <p style={{ fontSize: '1.125rem', color: '#666', maxWidth: '500px', margin: '0 auto 2.5rem' }}>
        Manage your insurance portfolio, purchase or renew coverage, and submit claims — all in one
        place.
      </p>

      <SignInButton />

      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '3rem',
          marginTop: '4rem',
          color: '#555',
          fontSize: '0.9rem',
        }}
      >
        {['Purchase & Renew Insurance', 'View Your Portfolio', 'Submit Claims'].map((item) => (
          <div key={item} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>✦</div>
            <div>{item}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
