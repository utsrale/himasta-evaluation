import type { Metadata } from 'next';
import { Playfair_Display } from 'next/font/google';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-playfair',
});

export const metadata: Metadata = {
  title: 'Farewell Awarding — HIMASTA 2026',
  description: 'Malam Penganugerahan & Voting Nominasi Makrab Farewell HIMASTA UNS 2026',
};

export default function AwardingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className={`${playfair.variable} min-h-screen flex flex-col`}>{children}</div>;
}
