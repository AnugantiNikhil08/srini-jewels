import './globals.css';
import Link from 'next/link';
import { getContent, policies } from '@/lib/content';
export const revalidate = 60;
import type { Metadata } from 'next';
// The favicon comes from src/app/icon.svg automatically
export const metadata = {
  title: 'Srini Jewellery',
  description: 'Gold and diamond jewellery with appointment booking',
  icons: {
    icon: '/logo.jpeg',
    shortcut: '/logo.jpeg',
    apple: '/logo.jpeg',
  },
};
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const c = await getContent();
  const colors = { '--accent': c.color_accent, '--background': c.color_background, '--foreground': c.color_text } as React.CSSProperties;
  return (
    <html lang="en" style={colors}>
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Marcellus&family=Figtree:wght@400;500;600&display=swap" /></head>
      <body className="font-sans antialiased bg-[var(--background)] text-[var(--foreground)]">
        <p className="text-center text-sm py-2 bg-[var(--accent)] text-white">{c.announcement}</p>
        <nav className="wrap flex flex-wrap gap-6 py-5 border-b border-[var(--border)]"><Link prefetch={true} href="/" className="font-serif text-2xl mr-auto">{c.logo_image ? <img src={c.logo_image} alt={c.store_name} className="h-12 w-auto" /> : c.store_name}</Link><Link prefetch={true} href="/shop">Shop</Link><Link prefetch={true} href="/book-appointment">{c.visit_button}</Link><Link prefetch={true} href="/wishlist">Wishlist</Link><Link prefetch={true} href="/cart">Cart</Link><Link prefetch={true} href="/orders">My Orders</Link><Link prefetch={true} href="/account">Account</Link></nav>
        <main className="wrap pb-16">{children}</main>
        <footer className="wrap py-10 border-t border-[var(--border)] text-sm"><p>{c.footer_text}</p><p>{c.store_address}</p>{c.whatsapp_number && <a className="underline" href={`https://wa.me/${c.whatsapp_number.replace(/\D/g, '')}`}>WhatsApp us: {c.whatsapp_number}</a>}
          <div className="flex flex-wrap gap-4 mt-4">{Object.entries(policies).map(([k, v]) => <Link key={k} href={`/policy/${k}`}>{v}</Link>)}</div></footer>
      </body>
    </html>
  );
}
