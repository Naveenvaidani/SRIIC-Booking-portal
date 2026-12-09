import type { Metadata, Viewport } from 'next';
import './globals.css';
import DevIndicatorSuppression from '../components/DevIndicatorSuppression';
import { getAssetPath } from '../utils/assetPath';

const iconUrl = getAssetPath('/sriif-logo-sm.png');

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#0a1630',
};

export const metadata: Metadata = {
  title: 'SRIIF — Core Laboratory Instrument Tracking & Slot Booking Portal',
  description: 'Scientific apparatus tracking and strict 24-hour day-prior booking portal for 30 Core Apparatus & Executive Conference Room at Sri Ramachandra Innovation Incubation Foundation (SRIIF · SRIHER, Chennai).',
  icons: {
    icon: [
      { url: iconUrl, type: 'image/png' },
    ],
    shortcut: iconUrl,
    apple: iconUrl,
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
        <link rel="icon" href={iconUrl} type="image/png" />
        <link rel="shortcut icon" href={iconUrl} />
        <link rel="apple-touch-icon" href={iconUrl} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Plus Jakarta Sans & Bricolage Grotesque from Google Fonts matching sriif-web */}
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Plus+Jakarta+Sans:ital,wght@0,300..800;1,300..800&family=Geist+Mono:wght@300..800&family=Anton&family=JetBrains+Mono:wght@400..800&display=swap"
          rel="stylesheet"
        />
        {/* Satoshi Font from Fontshare */}
        <link
          href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700,900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#f8fafc] text-[#0a1630] font-satoshi antialiased selection:bg-[#1b60b1] selection:text-white min-h-screen w-full overflow-x-clip">
        <DevIndicatorSuppression />
        {children}
      </body>
    </html>
  );
}
