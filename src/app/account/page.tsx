'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { signedIn, goLogin } from '@/lib/session';
import { signOut } from '@/lib/session-api';
export default function Account() {
  useEffect(() => { if (!signedIn()) goLogin(); }, []);
  return (
    <div className="my-8 space-y-4">
      <h2>Account</h2>
      <p><Link href="/orders" className="underline">My Orders</Link></p>
      <button className="btn-outline" onClick={signOut}>Sign out</button>
    </div>
  );
}
