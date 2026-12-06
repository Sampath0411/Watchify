import type { Metadata } from 'next';
import { Instrument_Serif, Schibsted_Grotesk, JetBrains_Mono } from 'next/font/google';
import { Providers } from '@/components/Providers';
import { Nav, MobileTabs } from '@/components/Chrome';
import './globals.css';

const display = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
});

const sans = Schibsted_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: { default: 'Watchify — Seen it? Prove it.', template: '%s · Watchify' },
  description: 'A movie tracker where watched has to be earned. Pass a short quiz, build a list that means something, and let your friends call your bluff.',
  openGraph: {
    title: 'Watchify — Seen it? Prove it.',
    description: 'Your list. No lies. Pass the quiz to earn a watched mark, then share your wrapped card.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <Providers>
          <Nav />
          <main className="min-h-screen">{children}</main>
          <MobileTabs />
        </Providers>
      </body>
    </html>
  );
}
