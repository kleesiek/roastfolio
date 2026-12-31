import './site.css';
import { settings, preview, siteUrl, accentVars } from '../lib/site.js';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: settings.name,
  robots: preview ? { index: false, follow: false } : undefined,
  formatDetection: { telephone: false },
};

export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en" style={accentVars()}>
      <body>{children}</body>
    </html>
  );
}
