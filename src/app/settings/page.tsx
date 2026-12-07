import type { Metadata } from 'next';
import { SettingsClient } from '@/components/SettingsClient';
import { Footer } from '@/components/Chrome';

export const metadata: Metadata = { title: 'Settings', robots: { index: false, follow: false } };

export default function SettingsPage() {
  return (
    <>
      <SettingsClient />
      <Footer />
    </>
  );
}
