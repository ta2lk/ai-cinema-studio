import './globals.css';
import type { Metadata, Viewport } from 'next';
export const metadata: Metadata = { title: 'AI CINEMA STUDIO', description: 'استوديو صناعة الأفلام والمونتاج بالذكاء الاصطناعي', applicationName: 'AI CINEMA STUDIO', appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'AI Cinema' } };
export const viewport: Viewport = { themeColor: '#080b12', width: 'device-width', initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="ar" dir="rtl"><body>{children}</body></html>; }
