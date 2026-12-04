import type { Metadata } from 'next';
import './globals.css';
import { siteMetadata, siteUrl } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteMetadata.title,
  description: siteMetadata.description,
  alternates: { canonical: siteUrl },
  openGraph: {
    title: siteMetadata.title,
    description: siteMetadata.description,
    url: siteUrl,
    siteName: 'ARUN SUIT',
    locale: 'th_TH',
    type: 'website',
    images: [{ url: '/og-arun-suit.png', width: 1200, height: 630, alt: 'ARUN SUIT งานตัดเย็บสูท' }],
  },
  twitter: { card: 'summary_large_image', images: ['/og-arun-suit.png'] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
