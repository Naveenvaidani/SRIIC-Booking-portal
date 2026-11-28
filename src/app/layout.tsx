import type { Metadata } from 'next';
import './globals.css';
import DevIndicatorSuppression from '../components/DevIndicatorSuppression';

export const metadata: Metadata = {
  title: 'SRIIF — Core Laboratory Instrument Tracking & Slot Booking Portal',
  description: 'High-contrast brutalist laboratory instrument tracking and strict 24-hour day-prior booking portal for 30 Core Apparatus at the Central Research Facility (SRIIF / BIRAC-BioNEST).',
  icons: {
    icon: [
      { url: '/sriif-logo.jpg', type: 'image/jpeg' },
    ],
    shortcut: '/sriif-logo.jpg',
    apple: '/sriif-logo.jpg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="icon" href="/sriif-logo.jpg" type="image/jpeg" />
        <link rel="shortcut icon" href="/sriif-logo.jpg" />
        <link rel="apple-touch-icon" href="/sriif-logo.jpg" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Anton Display Font from Google Fonts */}
        <link
          href="https://fonts.googleapis.com/css2?family=Anton&family=JetBrains+Mono:ital,wght@0,400..800;1,400..800&display=swap"
          rel="stylesheet"
        />
        {/* Satoshi Font from Fontshare */}
        <link
          href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700,900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#ffffff] text-[#171e19] font-satoshi antialiased selection:bg-[#ffe17c] selection:text-[#171e19] overflow-x-hidden">
        <DevIndicatorSuppression />
        {children}
      </body>
    </html>
  );
}
