import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { Providers } from '@/components/Providers';
import { Nav, MobileTabs } from '@/components/Chrome';
import './globals.css';

const display = localFont({
  src: [
    { path: '../../public/fonts/instrument-serif-regular.woff2', weight: '400', style: 'normal' },
    { path: '../../public/fonts/instrument-serif-italic.woff2', weight: '400', style: 'italic' },
  ],
  variable: '--font-display',
  display: 'swap',
});

const sans = localFont({
  src: '../../public/fonts/schibsted-grotesk.woff2',
  weight: '400 700',
  variable: '--font-sans',
  display: 'swap',
});

const mono = localFont({
  src: '../../public/fonts/jetbrains-mono.woff2',
  weight: '400 500',
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://watchify-pink.vercel.app'),
  title: { default: 'Watchify — Seen it? Prove it.', template: '%s · Watchify' },
  description: 'A movie tracker where watched has to be earned. Pass a short quiz, build a list that means something, and let your friends call your bluff.',
  applicationName: 'Watchify',
  alternates: { canonical: '/' },
  verification: { google: 'google7e3e360cec92e42e' },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Watchify — Seen it? Prove it.',
    description: 'Your list. No lies. Pass the quiz to earn a watched mark, then share your wrapped card.',
    type: 'website',
    siteName: 'Watchify',
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Watchify — Seen it? Prove it.',
    description: 'Your list. No lies. Pass the quiz to earn a watched mark.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <head>
        {/* Paint the saved theme before anything renders, so navigation never flashes. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('watchify:theme');if(t==='light'||t==='dark'){document.documentElement.dataset.theme=t}}catch(e){}`,
          }}
        />
      </head>
      <body>
        <Providers>
          <Nav />
          <main className="min-h-screen pb-24 md:pb-0">{children}</main>
          <MobileTabs />
        </Providers>
      </body>
    </html>
  );
}
