'use client';

import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import Image from 'next/image';

const navLinks = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/portfolio', label: 'Portfolio' },
  { href: '/insurance', label: 'Insurance' },
  { href: '/applications', label: 'Applications' },
  { href: '/claims', label: 'Claims' },
];

export function Navbar() {
  const { data: session } = useSession();

  return (
    <nav
      style={{
        background: '#003c8a',
        color: '#fff',
        padding: '0 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        height: '60px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
      }}
    >
      <Link href="/" style={{ color: '#fff', textDecoration: 'none', fontWeight: 700, fontSize: '1.1rem' }}>
        Zurich Portal
      </Link>

      {session && (
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              style={{ color: '#fff', textDecoration: 'none', fontSize: '0.9rem', opacity: 0.9 }}
            >
              {link.label}
            </Link>
          ))}

          {session.user?.image && (
            <Image
              src={session.user.image}
              alt={session.user.name ?? 'User'}
              width={30}
              height={30}
              style={{ borderRadius: '50%' }}
            />
          )}

          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            style={{
              background: 'rgba(255,255,255,0.15)',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.4)',
              padding: '0.375rem 0.875rem',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '0.875rem',
            }}
          >
            Sign out
          </button>
        </div>
      )}
    </nav>
  );
}
