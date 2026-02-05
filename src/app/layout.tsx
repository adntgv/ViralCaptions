import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'ViralCaptions — Auto-Generate Styled Video Captions',
  description:
    'Upload short videos, auto-transcribe, and generate trending caption styles. TikTok, YouTube, Netflix — export with burned-in subtitles. Free online tool.',
  keywords: [
    'video captions',
    'subtitle generator',
    'TikTok captions',
    'auto transcribe',
    'video subtitles',
    'caption styles',
  ],
  openGraph: {
    title: 'ViralCaptions — Styled Video Captions in Seconds',
    description:
      'Auto-transcribe and add trending caption styles to your short videos. No signup required.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-zinc-950 text-white antialiased min-h-screen flex flex-col`}>
        {children}
      </body>
    </html>
  );
}
