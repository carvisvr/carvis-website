'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import { useEffect, useState } from 'react';
import { ThemeToggle } from './ThemeToggle';

const items = [
  { href: '/', label: 'Ana Sayfa' },
  { href: '/platform', label: 'Platform' },
  { href: '/brain', label: 'Beyin' },
  { href: '/liver', label: 'Karaciğer' },
  { href: '/lung', label: 'Akciğer' },
  { href: '/viewer', label: '3B Görüntüleyici' },
  { href: '/immersive-vr', label: 'Sanal Gerçeklik Ortamı' },
  { href: '/technology', label: 'Teknoloji' },
  { href: '/results', label: 'Sonuçlar' },
  { href: '/publication', label: 'Makale' },
  { href: '/team', label: 'Ekip' },
  { href: '/contact', label: 'İletişim' },
];

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header
      data-site-nav
      className="sticky top-0 z-50 border-b hairline bg-bg/80 backdrop-blur-md"
      style={{ opacity: 1 }}
    >
      <div className="w-full pl-4 pr-6 md:pl-6 md:pr-12 flex items-center justify-between h-20">
        <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
          <Image src="/logo.png" alt="CARVIS" width={56} height={56} className="rounded-full" />
          <span className="font-mono text-[16px] tracking-tight2 font-semibold">CARVIS</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {items.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  'link-underline text-[15px] transition-colors',
                  active ? 'text-fg font-medium' : 'text-muted hover:text-fg'
                )}
              >
                {item.label}
                <span className="underline-bar" />
              </Link>
            );
          })}
          <ThemeToggle />
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            aria-label="Menü"
            aria-expanded={open}
            className="text-fg p-2 -mr-2"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="block w-5 h-[1.5px] bg-current mb-1.5" />
            <span className="block w-5 h-[1.5px] bg-current mb-1.5" />
            <span className="block w-5 h-[1.5px] bg-current" />
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t hairline">
          <nav className="px-6 py-5 flex flex-col gap-4">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-[15px] text-muted hover:text-fg"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
