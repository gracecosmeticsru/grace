import type { Metadata } from "next";
import "./globals.css";
import StoreShell from '@/components/store-shell';
import {previewVersion} from '@/lib/preview-version';

export const metadata: Metadata = {
  title: {default: "Grace Cosmetics — косметика и парфюмерия", template: "%s | Grace Cosmetics"},
  description: "Каталог косметики и парфюмерии Grace Cosmetics. Выберите свой оттенок, объём и ежедневный уход.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
  ...(previewVersion ? {robots: {index: false, follow: false}} : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className="antialiased">
        {previewVersion && <aside aria-label="Версия тестовой витрины" style={{background: '#211915', color: '#fff', padding: '8px 16px', fontSize: 12, textAlign: 'center', overflowWrap: 'anywhere'}}>
          Тестовая версия · Заказы отключены · <a href={previewVersion.commitUrl} style={{textDecoration: 'underline'}}>{previewVersion.sourceSha}</a>
        </aside>}
        <StoreShell>{children}</StoreShell>
      </body>
    </html>
  );
}
