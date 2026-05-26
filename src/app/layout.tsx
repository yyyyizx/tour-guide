import type { Metadata } from 'next';
import { Inspector } from 'react-dev-inspector';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: '旅行攻略生成器 | AI 旅行助手',
    template: '%s | AI 旅行助手',
  },
  description:
    '输入旅行地点和时间，AI 为你生成个性化旅行攻略和行李建议，让每一次旅行都完美无忧。',
  keywords: [
    '旅行攻略',
    'AI 旅行',
    '行程规划',
    '行李清单',
    '旅游建议',
    '自由行',
  ],
  authors: [{ name: 'AI Travel Assistant' }],
  generator: 'Coze Code',
  openGraph: {
    title: '旅行攻略生成器 | 你的 AI 旅行助手',
    description:
      '输入目的地，AI 为你量身定制专属旅行计划和行李建议，让旅行更轻松。',
    type: 'website',
    locale: 'zh_CN',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDev = process.env.COZE_PROJECT_ENV === 'DEV';

  return (
    <html lang="en">
      <body className={`antialiased`}>
        {isDev && <Inspector />}
        {children}
      </body>
    </html>
  );
}
