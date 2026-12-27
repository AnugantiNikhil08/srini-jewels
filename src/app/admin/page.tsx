'use client';
import { useCallback, useEffect, useState } from 'react';
import ImageInput from '@/components/ImageInput';
import { resources } from '@/lib/resources';
const tabs = ['content', ...Object.keys(resources), 'rates'];
export default function Admin() {
  const [tab, setTab] = useState('content');
  const [data, setData] = useState<any>(null);
  const [edit, setEdit] = useState<any>(null);
  const [msg, setMsg] = useState('');
  const call = useCallback(async (url: string, method = 'GET', body?: any) => {
    const r = await fetch(url, { method, body: body && JSON.stringify(body), headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
    if (r.status === 401 || r.status === 403) location.href = '/admin/login';
    const d = await r.json();
    setMsg(r.ok ? '' : d.error);
    return r.ok ? d : null;
  }, []);
  const load = useCallback(async () => {
    setEdit(null);
    if (tab !== 'rates') setData({ tab, value: await call(`/api/admin/${tab}`) });
  }, [tab, call]);
  useEffect(() => { load(); }, [load]);

  async function save(e: React.FormEvent<HTMLFormElement>, url: string, method: string) {
    e.preventDefault();
    const form = e.currentTarget;
    const body: any = Object.fromEntries(new FormData(form) as any);
    form.querySelectorAll<HTMLInputElement>('input[type=checkbox]').forEach((c) => (body[c.name] = c.checked));
    const qty = form.querySelector<HTMLInputElement>('input[name=stockQuantity]');
    if (method === 'PUT' && qty && qty.value === qty.defaultValue) delete body.stockQuantity;
    if (await call(url, method, body)) { if (tab !== 'rates') await load(); setMsg('Saved. Refresh the site to see it.'); }
  }
  const input = (name: string, type: string, value: any) => type === 'images' || name.endsWith('_image') ? (
    <ImageInput key={name} name={name} multiple={type === 'images'} initial={[value || []].flat()} />
  ) : type === 'coupontype' ? (
    <label key={name} className="block text-sm">type
      <select name={name} defaultValue={value || 'percentage'} className="input-field"><option value="percentage">Percentage off</option><option value="fixed_amount">Fixed amount off</option></select>
    </label>
  ) : type === 'courier' ? (
    <label key={name} className="block text-sm">courier name
      <input name={name} list="couriers" defaultValue={value || ''} className="input-field" />
      <datalist id="couriers">{['Blue Dart', 'Sequel Logistics', 'BVC', 'Delhivery', 'DHL', 'FedEx'].map((x) => <option key={x} value={x} />)}</datalist>
    </label>
  ) : type === 'orderstatus' ? (
    <label key={name} className="block text-sm">status
      <select name={name} defaultValue={value} className="input-field">{['Pending', 'Confirmed', 'Crafting', 'Shipped', 'Delivered', 'Cancelled'].map((s) => <option key={s}>{s}</option>)}</select>
    </label>
  ) : name.startsWith('policy_') ? (
    <label key={name} className="block text-sm">{name.replace(/_/g, ' ')}<textarea name={name} rows={6} defaultValue={value} className="input-field" /></label>
  ) : (
    <label key={name} className="block text-sm">{name.replace(/_/g, ' ')}
      {type === 'checkbox' ? <input type="checkbox" name={name} defaultChecked={!!value} className="ml-2" />
        : <input name={name} type={type} step="any" defaultValue={type === 'date' ? value?.slice(0, 10) : value ?? ''} className={type === 'color' ? 'block h-10 w-20' : 'input-field'} />}
    </label>
  );
  const res = resources[tab], value = data?.tab === tab ? data.value : null;
  return (
    <div className="my-6">
      <div className="flex flex-wrap gap-2 mb-6">
        {tabs.map((t) => <button key={t} onClick={() => setTab(t)} className={t === tab ? 'btn-primary' : 'btn-outline'}>{resources[t]?.label || (t === 'content' ? 'Site content' : 'Metal rates')}</button>)}
        <button className="underline ml-auto" onClick={() => { localStorage.removeItem('token'); location.href = '/admin/login'; }}>Sign out</button>
      </div>
      <p role="status" className="mb-3 font-medium">{msg}</p>
      {tab === 'content' && value && (
        <form onSubmit={(e) => save(e, '/api/admin/content', 'PUT')} className="max-w-xl space-y-3">
          {Object.entries(value).map(([k, v]) => input(k, k.startsWith('color_') ? 'color' : 'text', v))}
          <button className="btn-primary">Save content</button>
        </form>
      )}
      {tab === 'rates' && (
        <form onSubmit={(e) => save(e, '/api/rates', 'PUT')} className="max-w-sm space-y-3">
          <p>Saving recalculates the price of every product with these metals.</p>
          {['rate22k', 'rate18k', 'rateSilver'].map((k) => input(k, 'number', ''))}
          <button className="btn-primary">Update rates</button>
        </form>
      )}
      {res && value && (edit ? (
        <form key={edit.id || 'new'} onSubmit={(e) => save(e, `/api/admin/${tab}/${edit.id || ''}`, edit.id ? 'PUT' : 'POST')} className="max-w-xl space-y-3">
          {res.fields.map(([n, t]) => input(n, t, edit[n]))}
          <button className="btn-primary">Save</button> <button type="button" className="btn-outline" onClick={() => setEdit(null)}>Cancel</button>
        </form>
      ) : (
        <>
          {res.create && <button className="btn-primary mb-3" onClick={() => setEdit({})}>Add new</button>}
          {value.map((r: any) => (
            <div key={r.id} className="flex flex-wrap gap-4 border-b py-3">
              <span className="mr-auto">{r[res.title]} <span className="text-[var(--muted)]">{r.status || r.role}{tab === 'order' && ` · ${r.paymentMethod}${r.paidAt ? ', paid' : ', not paid'}`}</span>
              {r.customerPhone && <a className="underline" target="_blank" rel="noreferrer" href={`https://wa.me/${r.customerPhone.replace(/\D/g, '').replace(/^(\d{10})$/, '91$1')}?text=${encodeURIComponent(`Hello ${r.customerName}, about ${r.orderNumber || r.bookingId}: status ${r.status}.`)}`}>WhatsApp</a>}</span>
              {tab === 'order' && <span className="w-full text-sm">{r.orderItems?.map((i: any) => `${i.productName}${i.size ? ` (size ${i.size})` : ''} x${i.quantity}`).join(', ')}</span>}
              {r.refundStatus && <span className="font-medium">{r.refundStatus}</span>}
              {r.refundStatus === 'REFUND_PENDING' && <button className="underline" onClick={async () => { if (confirm(`Refund ${r.orderNumber} in full?`) && await call('/api/admin/refund', 'POST', { orderId: r.id })) load(); }}>Approve refund</button>}
              <button className="underline" onClick={() => setEdit(r)}>Edit</button>
              <button className="underline" onClick={async () => { if (confirm(`Delete ${r[res.title]}?`) && await call(`/api/admin/${tab}/${r.id}`, 'DELETE')) load(); }}>Delete</button>
            </div>
          ))}
        </>
      ))}
    </div>
  );
}
