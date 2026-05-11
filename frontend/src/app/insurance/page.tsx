import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { InsuranceForm } from '@/components/InsuranceForm';

export default async function InsurancePage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/');

  return (
    <div>
      <h1 style={{ marginBottom: '0.25rem' }}>Insurance Plans</h1>
      <p style={{ color: '#555', marginBottom: '2rem' }}>
        Purchase or renew your insurance coverage
      </p>
      <InsuranceForm userEmail={session.user?.email ?? ''} userName={session.user?.name ?? ''} />
    </div>
  );
}
