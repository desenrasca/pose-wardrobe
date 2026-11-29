import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';

import { AppProviders } from '@/components/site/AppProviders';

import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
    metadataBase: new URL('https://ailibrary.opensegra.com'),
    title: { default: 'Pose Wardrobe — ポーズと衣装のビジュアルリファレンス', template: '%s · Pose Wardrobe' },
    description: '全ポーズにリグ付き3Dマネキンを備えた、ポーズと衣装のリファレンス集。',
    applicationName: 'Pose Wardrobe',
    verification: {
        google: 'ku_LwOuzhXNeqJOHBY0Gole3cjLpiPlxZkuykJOr_6c'
    },
    openGraph: {
        type: 'website',
        siteName: 'Pose Wardrobe',
        title: 'Pose Wardrobe — ポーズと衣装のビジュアルリファレンス',
        description: '全ポーズにリグ付き3Dマネキンを備えた、ポーズと衣装のリファレンス集。',
        images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Pose Wardrobe — ポーズ・衣装・3Dリファレンスのスタジオ' }]
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Pose Wardrobe — ポーズと衣装のビジュアルリファレンス',
        description: '全ポーズにリグ付き3Dマネキンを備えた、ポーズと衣装のリファレンス集。',
        images: ['/opengraph-image']
    }
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
    return (
        <html lang="ja" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`} suppressHydrationWarning>
            <body className="h-full bg-background text-foreground">
                <AppProviders>{children}</AppProviders>
            </body>
        </html>
    );
}
