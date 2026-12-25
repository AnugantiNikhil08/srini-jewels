// Browser helpers. The server checks the token again, so this is only for a smooth redirect.
export function signedIn() {
  try {
    const part = localStorage.getItem('token')!.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(part)).exp * 1000 > Date.now();
  } catch { return false; }
}
export const goLogin = () => { location.href = `/login?next=${encodeURIComponent(location.pathname)}`; };
// Only return to pages on this site
export function nextPage(fallback: string) {
  const u = new URL(new URLSearchParams(location.search).get('next') || fallback, location.origin);
  return u.origin === location.origin ? u.href : fallback;
}
