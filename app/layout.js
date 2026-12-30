import './globals.css';
import { SITE_URL } from '../lib/pages';
import { SITE_NAME } from '../lib/site';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: 'gradebench | Free Grade and GPA Calculators',
  description: 'Free grade, final exam and GPA calculators for students.',
};

export const viewport = { themeColor: '#1b362d' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
