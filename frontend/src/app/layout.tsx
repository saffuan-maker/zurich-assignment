import type { Metadata } from 'next';
import { Providers } from '@/components/Providers';
import { Navbar } from '@/components/Navbar';
import './globals.css';

export const metadata: Metadata = {
  title: 'Zurich Insurance Portal',
  description: 'Manage your insurance portfolio, purchase coverage, and submit claims.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Navbar />
          <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1.5rem' }}>
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
