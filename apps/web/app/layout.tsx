import './styles.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AirBiz Secure Starter',
  description: 'Security-first field service platform for AC businesses',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
