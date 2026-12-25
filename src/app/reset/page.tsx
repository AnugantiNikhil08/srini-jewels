'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
export default function Reset() {
  const [token, setToken] = useState('');
  const [msg, setMsg] = useState('');
  useEffect(() => setToken(location.hash.slice(1)), []);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = { token, ...Object.fromEntries(new FormData(e.currentTarget) as any) };
    const d = await (await fetch(`/api/auth/${token ? 'reset' : 'forgot'}`, { method: 'POST', body: JSON.stringify(body) })).json();
    setMsg(d.message || d.error);
  }
  return (
    <form key={token} onSubmit={submit} className="card max-w-sm mx-auto my-12 p-8 space-y-4">
      <h2>{token ? 'New password' : 'Reset password'}</h2>
      {token ? <input name="password" type="password" minLength={8} required placeholder="New password" aria-label="New password" className="input-field" />
        : <input name="email" type="email" required placeholder="Email" aria-label="Email" className="input-field" />}
      <button className="btn-primary w-full">{token ? 'Change password' : 'Send reset link'}</button>
      <p role="status">{msg}</p>
      <Link href="/login" className="underline text-sm">Back to sign in</Link>
    </form>
  );
}
