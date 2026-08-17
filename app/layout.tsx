import './globals.css';
import type { Metadata } from 'next';
import { Hind } from 'next/font/google';
import { SiteHeader } from '@/components/site/site-header';
import { SiteFooter } from '@/components/site/site-footer';
import { AnnouncementBar } from '@/components/site/announcement-bar';
import { WhatsAppButton } from '@/components/site/whatsapp-button';
import { CartProvider } from '@/components/site/cart-provider';
import { ToastProvider } from '@/components/site/toast-provider';
import { LanguageProvider } from '@/components/site/language-provider';
import { PromotionalPopup } from '@/components/site/promotional-popup';
import { BottomNav } from '@/components/site/bottom-nav';

const hind = Hind({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-hind',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SEED BARI - বীজ, গাছ ও কৃষি পণ্যের অনলাইন স্টোর',
  description: 'সিড বাড়ি - বাংলাদেশের বিশ্বস্ত বীজ, গাছ, বাগান ও কৃষি পণ্যের অনলাইন স্টোর। ক্যাশ অন ডেলিভারি সারাদেশে।',
  metadataBase: new URL('https://www.seedbari.com'),
  openGraph: {
    title: 'SEED BARI',
    description: 'বীজ, গাছ ও কৃষি পণ্যের অনলাইন স্টোর',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn" suppressHydrationWarning>
      <body className={hind.variable} suppressHydrationWarning>
        <LanguageProvider>
        <ToastProvider>
          <CartProvider>
            <AnnouncementBar />
            <SiteHeader />
            <main className="min-h-screen">{children}</main>
            <SiteFooter />
            <WhatsAppButton />
            <PromotionalPopup location="main" />
            <BottomNav />
          </CartProvider>
        </ToastProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
