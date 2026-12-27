export const appUrl = () => (process.env.NEXT_PUBLIC_APP_URL || process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
export const redirectUri = () => `${appUrl()}/api/auth/google/callback`;
// Only paths on this site, so the login can't be used to send people elsewhere
export function safePath(value: string | null | undefined) {
  const base = appUrl(), u = new URL(value || '/orders', base);
  return u.origin === new URL(base).origin ? u.pathname + u.search : '/orders';
}
