'use client';
import { useState } from 'react';
// Shrinks large photos in the browser before upload
async function shrink(file: File, logo: boolean) {
  const bmp = await createImageBitmap(file).catch(() => { throw new Error('This file type cannot be read. Use JPG, PNG or WEBP.'); });
  const k = Math.min(1, (logo ? 600 : 1600) / Math.max(bmp.width, bmp.height));
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  const g = c.getContext('2d')!;
  if (!logo) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); } // logos stay transparent
  g.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise<Blob>((ok) => c.toBlob((b) => ok(b!), logo ? 'image/png' : 'image/jpeg', 0.85));
}
export default function ImageInput({ name, initial, multiple }: { name: string; initial: string[]; multiple?: boolean }) {
  const [urls, setUrls] = useState(initial);
  const [msg, setMsg] = useState('');
  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target, files = Array.from(input.files || []);
    for (const [i, file] of files.entries()) {
      setMsg(`Uploading ${i + 1} of ${files.length}…`);
      try {
        const body = new FormData(); body.append('file', await shrink(file, name === 'logo_image'));
        const res = await fetch('/api/images', { method: 'POST', body, headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
        const d = await res.json().catch(() => ({ error: `Server error ${res.status}` }));
        if (res.status === 401) throw new Error('Your sign-in expired. Sign in again.');
        if (!res.ok) throw new Error(d.error);
        setUrls((u) => (multiple ? [...u, d.url] : [d.url]));
      } catch (err: any) { setMsg(`Could not upload ${file.name}: ${err.message}`); input.value = ''; return; }
    }
    setMsg('Uploaded. Press Save to keep the changes.'); input.value = '';
  }
  return (
    <div className="text-sm space-y-2">
      <p>{name.replace(/_/g, ' ')}</p>
      <input type="hidden" name={name} value={urls.join(',')} />
      <div className="flex flex-wrap gap-3">
        {urls.map((u) => (
          <div key={u}>
            <img src={u} alt="" className="w-24 h-24 object-cover border" />
            <button type="button" className="underline" onClick={() => setUrls(urls.filter((x) => x !== u))}>Remove</button>
          </div>
        ))}
      </div>
      <label className="btn-outline cursor-pointer">{multiple ? 'Add images' : 'Upload image'}
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} onChange={upload} className="sr-only" />
      </label>
      <p role="status">{msg}</p>
    </div>
  );
}
