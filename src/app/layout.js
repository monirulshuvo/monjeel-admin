import { Toaster } from 'sonner';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata = {
  title: 'Admin Panel',
  description: 'E-commerce admin dashboard',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${plusJakartaSans.variable} ${jetBrainsMono.variable}`}>
      <body className="bg-slate-50 text-slate-900 text-sm antialiased selection:bg-emerald-500/20 selection:text-emerald-500">
        {children}
        <Toaster position="top-right" richColors expand={true} />
      </body>
    </html>
  );
}