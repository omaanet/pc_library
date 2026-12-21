// src/app/layout.tsx
import type { Viewport } from 'next';
import { Providers } from '@/providers/providers';
import { Toaster } from '@/components/ui/toaster';
import { baseFont, displayFont, readingFont } from '@/config/fonts';
import { metadata } from '@/config/metadata';
import { getCurrentSessionUser } from '@/lib/auth-utils';
import { APP_CONTENT_SECURITY_POLICY } from '@/lib/security/csp';
import { getBookAccessSettings } from '@/lib/db/queries/book-access-settings';
import { DEFAULT_BOOK_ACCESS_SETTINGS } from '@/config/book-access';
import { getBookDialogTemplate } from '@/lib/db/queries/book-dialog-template';
import { DEFAULT_BOOK_DIALOG_TEMPLATE } from '@/config/book-dialog-template';
import { getKidsLibraryEnabled } from '@/lib/db/queries/kids-library-setting';
import { DEFAULT_KIDS_LIBRARY_ENABLED } from '@/config/kids';
import '@/styles/globals.css';

export { metadata };

export const viewport: Viewport = {
    width: 'device-width',
    initialScale: 1,
    themeColor: [
        { media: '(prefers-color-scheme: light)', color: 'white' },
        { media: '(prefers-color-scheme: dark)', color: 'black' },
    ],
};

export default async function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [initialUser, initialBookAccessSettings, initialBookDialogTemplate, initialKidsLibraryEnabled] = await Promise.all([
        getCurrentSessionUser(),
        getBookAccessSettings().catch(() => DEFAULT_BOOK_ACCESS_SETTINGS),
        getBookDialogTemplate().catch(() => DEFAULT_BOOK_DIALOG_TEMPLATE),
        getKidsLibraryEnabled().catch(() => DEFAULT_KIDS_LIBRARY_ENABLED),
    ]);

    return (
        <html lang="it" suppressHydrationWarning data-scroll-behavior="smooth">
            <head>
                {/* Security meta tags */}
                <meta httpEquiv="X-Content-Type-Options" content="nosniff" />
                <meta httpEquiv="X-XSS-Protection" content="1; mode=block" />
                <meta httpEquiv="Referrer-Policy" content="strict-origin-when-cross-origin" />
                <meta
                    httpEquiv="Content-Security-Policy"
                    content={APP_CONTENT_SECURITY_POLICY}
                />
            </head>
            <body className={`${baseFont.className} ${baseFont.variable} ${displayFont.variable} ${readingFont.variable}`}>
                {/* <div className="grain-overlay" aria-hidden="true" /> */}
                <Providers
                    initialUser={initialUser}
                    initialBookAccessSettings={initialBookAccessSettings}
                    initialBookDialogTemplate={initialBookDialogTemplate}
                    initialKidsLibraryEnabled={initialKidsLibraryEnabled}
                >
                    <div className="relative min-h-screen flex flex-col">
                        {children}
                    </div>
                    <Toaster />
                </Providers>
            </body>
        </html>
    );
}
