import type { Metadata, Viewport } from 'next';
import { Black_Han_Sans, Jua } from 'next/font/google';
import '@/app/styles/globals.css';

// 빌드 때 받아서 같이 배포 (런타임 외부 요청 없음). 캔버스도 같은 글꼴을 CSS 변수로 읽어 씀
const display = Black_Han_Sans({ weight: '400', subsets: ['latin'], variable: '--font-black-han', display: 'swap' });
const body = Jua({ weight: '400', subsets: ['latin'], variable: '--font-jua', display: 'swap' });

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
    <html lang="ko" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
