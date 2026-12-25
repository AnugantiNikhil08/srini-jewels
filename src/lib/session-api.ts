export const authHeaders = (): Record<string, string> => {
  const t = localStorage.getItem('token');
  return t ? { Authorization: `Bearer ${t}` } : {};
};
// Releases reservations before forgetting the token
export async function signOut() {
  await fetch('/api/cart', { method: 'DELETE', headers: authHeaders() }).catch(() => {});
  localStorage.removeItem('token'); localStorage.removeItem('cart'); location.href = '/';
}
