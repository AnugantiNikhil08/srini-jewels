'use client';
import { useEffect, useState } from 'react';
import { nextPage } from '@/lib/session';
export default function AuthForm({ admin = false }) {
  const [join, setJoin] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => { if (new URLSearchParams(location.search).get('reason') === 'cart') setMsg('Please login to add items to your cart'); }, []);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const res = await fetch(`/api/auth/${join ? 'register' : 'login'}`, { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget) as any)) });
    const d = await res.json();
    if (!res.ok) return setMsg(d.error);
    if (admin && d.user.role !== 'admin') return setMsg('This account is not an admin.');
    localStorage.setItem('token', d.token);
    location.href = admin ? '/admin' : nextPage('/account');
  }
  return (
    <form onSubmit={submit} className="card max-w-sm mx-auto my-12 p-8 space-y-4">
      <h2>{admin ? 'Admin sign in' : join ? 'Create account' : 'Sign in'}</h2>
      {join && <input name="name" placeholder="Name" aria-label="Name" required className="input-field" />}
      <input name="email" type="email" placeholder="Email" aria-label="Email" required className="input-field" />
      <input name="password" type="password" placeholder="Password" aria-label="Password" required minLength={join ? 8 : 1} className="input-field" />
      <button className="btn-primary w-full">{join ? 'Create account' : 'Sign in'}</button>
      {!admin && <button type="button" className="underline text-sm" onClick={() => setJoin(!join)}>{join ? 'I already have an account' : 'Create a new account'}</button>}
      <a href="/reset" className="block underline text-sm">Forgot password?</a>
      <p role="alert">{msg}</p>
    </form>
  );
}
