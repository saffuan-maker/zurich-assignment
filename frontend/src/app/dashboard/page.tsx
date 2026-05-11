import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { CustomerList } from '@/components/CustomerList';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/');

  return (
    <div>
      <h1 style={{ marginBottom: '0.25rem' }}>Dashboard</h1>
      <p style={{ color: '#555', marginBottom: '2rem' }}>Welcome back, {session.user?.name}!</p>
      <CustomerList />
    </div>
  );
}
