import type { Metadata, Viewport } from 'next';
import '@/app/styles/globals.css';

export const metadata: Metadata = {
  title: '돼지가 우주를 먹었다',
  description: '병맛 성장형 먹방 게임',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
