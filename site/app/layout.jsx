import './site.css';
import { settings, preview, siteUrl, accentVars, base } from '../lib/site.js';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: settings.name,
  robots: preview ? { index: false, follow: false } : undefined,
  formatDetection: { telephone: false },
  // Safari on the iPhone shows a small banner to open or get the app.
  itunes: settings.app_store_id ? { appId: settings.app_store_id } : undefined,
};

export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en" style={accentVars()}>
      {/* The site's only script: it turns the email addresses into links (see components/drawings.jsx, Mail). */}
      <body>{children}<script src={`${base}/mail.js`} defer data-keep="" /></body>
    </html>
  );
}
