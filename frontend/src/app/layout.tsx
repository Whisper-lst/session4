'use client';

import './globals.css';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { useAppStore } from '@/store/appStore';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const loadWorkspaces = useAppStore((state) => state.loadWorkspaces);

  useEffect(() => {
    loadWorkspaces();
  }, [loadWorkspaces]);

  return (
    <html lang="zh-CN" className="dark">
      <body className={`${inter.className} min-h-screen bg-dark-950 text-dark-50`}>
        {children}
      </body>
    </html>
  );
}
