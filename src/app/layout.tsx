import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '../lib/auth';

export const metadata: Metadata = {
  title: 'Fitmode — 8-Week Fitness Transformation platform',
  description: 'Personalized beginner workout splits, progression mechanics, fat loss tools, and elite coach oversight in a beautiful, non-intimidating system.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
