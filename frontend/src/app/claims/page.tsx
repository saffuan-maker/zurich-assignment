import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { ClaimsForm } from '@/components/ClaimsForm';

export default async function ClaimsPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/');

  return (
    <div>
      <h1 style={{ marginBottom: '0.25rem' }}>Submit a Claim</h1>
      <p style={{ color: '#555', marginBottom: '2rem' }}>
        File a new insurance claim and track its status
      </p>
      <ClaimsForm userEmail={session.user?.email ?? ''} />
    </div>
  );
}
