import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: {
    default: 'CaseStudyGen - Transform Your Work Into Compelling Case Studies',
    template: '%s | CaseStudyGen',
  },
  description:
    'AI-powered tool that helps Product Designers create compelling portfolio case studies from their complex projects.',
  keywords: ['case study', 'portfolio', 'product design', 'UX design', 'AI'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
