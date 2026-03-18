import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { cn } from '@/lib/utils';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'LLM 토큰 환율 보드',
  description: 'LLM API 토큰 가격을 환율 보드처럼 실시간으로 비교',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning className={cn('font-sans', inter.variable)}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `
          (function(){try{var d=document.documentElement;var t=localStorage.getItem('theme');
          if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme:dark)').matches))d.classList.add('dark');
          }catch(e){}})();
        `}} />
      </head>
      <body className="bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
