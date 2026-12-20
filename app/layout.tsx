import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Stirox HMS — Hospital Management System',
  description:
    'Stirox HMS by Stirox Technologies Pvt Ltd — Modern clinical, OPD, IPD, billing, pharmacy, and lab operations for Indian hospitals.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <body className="min-h-full bg-[#F7F8FA] text-[#0F172A] antialiased">
        {children}
      </body>
    </html>
  );
}
