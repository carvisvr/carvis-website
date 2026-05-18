import type { Metadata } from 'next';
import './globals.css';
import { Inter, JetBrains_Mono } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jbm = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.carvisvr.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'CARVIS · Klinik radyoloji için karar destek platformu',
    template: '%s · CARVIS',
  },
  description:
    'CARVIS, beyin, karaciğer ve akciğer için otomatik segmentasyon, üç boyutlu anatomik inceleme ve yapılandırılmış raporlamayı çevrimdışı bir iş istasyonu uygulamasında birleştiren bir araştırma prototipidir.',
  applicationName: 'CARVIS',
  openGraph: {
    title: 'CARVIS · Klinik radyoloji için karar destek platformu',
    description:
      'Beyin, karaciğer ve akciğer için segmentasyon, anatomik lokalizasyon ve yapılandırılmış raporlama.',
    type: 'website',
    locale: 'tr_TR',
    url: siteUrl,
  },
  robots: {
    index: true,
    follow: true,
  },
};

// FOUC-prevention: runs before paint, sets `.dark` based on stored preference
// or OS setting. Inlined as a blocking script in <head> so the first paint
// is correct.
const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('carvis-theme');
    var theme = (stored === 'dark' || stored === 'light')
      ? stored
      : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    if (theme === 'dark') document.documentElement.classList.add('dark');
    document.documentElement.dataset.theme = theme;
  } catch (e) {}
})();
`.trim();

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={`${inter.variable} ${jbm.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
