import type { Metadata } from 'next';
import { Landing } from '@/components/Landing';
import { Footer } from '@/components/Chrome';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function HomePage() {
  return (
    <>
      <Landing />
      <Footer />
    </>
  );
}
