import type { Metadata } from 'next';
import { Inter, Outfit, JetBrains_Mono } from 'next/font/google';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import './globals.css';

const inter = Inter({
    subsets: ['latin'],
    variable: '--font-inter',
    display: 'swap',
});

const outfit = Outfit({
    subsets: ['latin'],
    variable: '--font-outfit',
    display: 'swap',
});

const jetbrains = JetBrains_Mono({
    subsets: ['latin'],
    variable: '--font-jetbrains',
    display: 'swap',
});

export const metadata: Metadata = {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://blog.lernox.in'),
    title: {
        default: 'Lernox Blog - AI, Tech & Innovation Insights',
        template: '%s | Lernox Blog',
    },
    description:
        'Explore cutting-edge insights on AI, machine learning, cloud computing, web development, and emerging technologies. Stay ahead with Lernox Technologies.',
    keywords: [
        'AI',
        'machine learning',
        'web development',
        'cloud computing',
        'technology blog',
        'programming',
        'software engineering',
        'Lernox',
    ],
    authors: [{ name: 'Lernox Technologies', url: 'https://lernox.in' }],
    creator: 'Lernox Technologies Private Limited',
    publisher: 'Lernox Technologies Private Limited',
    formatDetection: {
        email: false,
        address: false,
        telephone: false,
    },
    openGraph: {
        type: 'website',
        locale: 'en_US',
        url: 'https://blog.lernox.in',
        siteName: 'Lernox Blog',
        title: 'Lernox Blog - AI, Tech & Innovation Insights',
        description:
            'Explore cutting-edge insights on AI, machine learning, cloud computing, web development, and emerging technologies.',
        images: [
            {
                url: '/og-image.png',
                width: 1200,
                height: 630,
                alt: 'Lernox Blog',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Lernox Blog - AI, Tech & Innovation Insights',
        description: 'Explore cutting-edge insights on AI, machine learning, and emerging technologies.',
        images: ['/og-image.png'],
        creator: '@lernoxtech',
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
    verification: {
        google: 'your-google-verification-code',
    },
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body
                className={`${inter.variable} ${outfit.variable} ${jetbrains.variable} min-h-screen flex flex-col`}
            >
                <ThemeProvider
                    attribute="class"
                    defaultTheme="system"
                    enableSystem
                    disableTransitionOnChange
                >
                    <Header />
                    <main className="flex-1">{children}</main>
                    <Footer />
                </ThemeProvider>
            </body>
        </html>
    );
}
