'use client';
import { useEffect } from 'react';
import { nextPage } from '@/lib/session';
export default function Done() {
  useEffect(() => {
    const token = document.cookie.match(/(?:^|; )g_token=([^;]+)/)?.[1];
    document.cookie = 'g_token=; Max-Age=0; path=/';
    if (token) localStorage.setItem('token', token);
    location.replace(token ? nextPage('/orders') : '/login?error=google');
  }, []);
  return <p className="my-8">Signing you in…</p>;
}
