'use client';
import { useEffect, useState } from 'react';
import { authHeaders } from '@/lib/session-api';
type Info = { available: number; reserved: boolean; inCart: number };
// All badges on a page share one request
let queue: { id: string; done: (i?: Info) => void }[] = [];
function load(id: string, done: (i?: Info) => void) {
  if (!queue.length) setTimeout(async () => {
    const batch = queue; queue = [];
    try {
      const r = await fetch(`/api/stock?ids=${Array.from(new Set(batch.map((b) => b.id))).join(',')}`, { headers: authHeaders() });
      if (r.ok) { const d = await r.json(); batch.forEach((b) => b.done(d[b.id])); }
    } catch { /* keep the last known value */ }
  }, 30);
  queue.push({ id, done });
}
export function useStock(id: string) {
  const [info, setInfo] = useState<Info>();
  useEffect(() => {
    const run = () => { if (!document.hidden) load(id, setInfo); };
    run();
    const timer = setInterval(run, 30_000);
    window.addEventListener('stock-changed', run);
    return () => { clearInterval(timer); window.removeEventListener('stock-changed', run); };
  }, [id]);
  return info;
}
export function Badge({ info }: { info?: Info }) {
  if (!info) return null;
  const { available: n, reserved } = info;
  const [text, style] = n === 0 ? [reserved ? 'Reserved in another cart' : 'Out of Stock', 'bg-gray-200 text-gray-800']
    : n === 1 ? ['Only 1 left!', 'bg-red-100 text-red-800'] : n <= 5 ? [`Only ${n} left — Few left!`, 'bg-amber-100 text-amber-900'] : ['In Stock', 'text-green-800'];
  return <span className={`badge ${style}`}>{text}</span>;
}
export default function StockBadge({ id, quiet }: { id: string; quiet?: boolean }) {
  const info = useStock(id);
  return quiet && info && info.available > 5 ? null : <Badge info={info} />;
}
