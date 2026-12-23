'use client';

import { KidsPortal } from '@/components/kids/kids-portal';
import { useKidsLibrary } from '@/context/kids-library-context';
import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { RootNav } from '@/components/layout/root-nav';
import { BookCollectionWrapper } from '@/components/books/book-collection-wrapper';
import { AuthModal } from '@/components/auth/auth-modal';
import { useAuth } from '@/context/auth-context';
import { SiteFooter } from '@/components/shared/site-footer';
import { PreviewsCollection } from '@/components/books/previews-collection';
import { BookErrorBoundary } from '@/components/books/book-error-boundary';
import { SITE_CONFIG } from '@/config/site-config';
import { displayFontClass } from '@/config/fonts';
import { siteContributionText, siteDescription, siteIntro, siteSubtitle, siteTitle } from '@/config/metadata';

export default function HomePage({ maintenanceMessage }: { maintenanceMessage: string | null }) {
    const { enabled: kidsLibraryEnabled } = useKidsLibrary();
    const { state: { isAuthenticated } } = useAuth();
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

    return (
        <>
            <RootNav
                isAuthenticated={isAuthenticated}
                onAuthClick={() => setIsAuthModalOpen(true)}
            />

            <main className="flex-1 mx-2 sm:container sm:mx-auto">
                {/* Hero Section */}
                <section className="relative isolate overflow-hidden pt-12 pb-4 sm:pt-12 sm:pb-6">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-1/2 top-0 -z-20 h-full min-h-[15rem] w-screen -translate-x-1/2 bg-[url('/butterfly_contours.svg')] bg-no-repeat dark:opacity-[1] sm:hidden"
                        style={{
                            backgroundPosition: 'center 45%',
                            backgroundSize: '155vw auto',
                        }}
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-1/2 top-0 -z-20 hidden h-full min-h-[17rem] w-screen -translate-x-1/2 bg-[url('/butterfly_contours.svg')] bg-no-repeat dark:opacity-[1] sm:block"
                        style={{
                            backgroundPosition: 'center 44%',
                            backgroundSize: 'min(1400px, 115vw) auto',
                        }}
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-1/2 top-0 -z-10 h-full min-h-[15rem] w-screen -translate-x-1/2 bg-background/65 dark:bg-background/70 sm:min-h-[17rem]"
                    />
                    <div className="container relative z-10">
                        <div className="space-y-1 text-center sm:space-y-3">
                            <h1 className={`text-4xl font-medium tracking-tight md:tracking-normal sm:text-6xl text-sky-600 dark:text-sky-400 ${displayFontClass}`}>
                                {siteTitle}
                            </h1>
                            <h2 className={`text-4xl font-medium tracking-tight md:tracking-normal sm:text-5xl text-sky-600 dark:text-sky-400 ${displayFontClass}`}>
                                {siteSubtitle}
                            </h2>

                            <div className="mx-auto max-w-5xl text-sm md:text-lg tracking-tight md:tracking-normal text-sky-500 dark:text-sky-300">
                                <div className="block pt-3 sm:pt-5">{siteIntro}.</div>
                                <div className="relative mx-auto mt-4 max-w-4xl px-2 py-1 text-left text-sm leading-6 text-sky-600/80 sm:px-6 md:text-base md:leading-7 dark:text-sky-300/75">
                                    <div
                                        className="[&_blockquote]:mt-5 [&_blockquote]:text-center [&_blockquote_p]:mb-1 [&_blockquote_p]:font-normal [&_blockquote_p]:italic [&_cite]:block [&_cite]:text-sm [&_cite]:font-semibold [&_cite]:not-italic md:[&_cite]:text-base [&_p]:mb-2 [&_p]:last:mb-0 [&_.signature]:text-right [&_.signature]:font-[family-name:var(--font-display)] [&_.signature]:text-2xl [&_.signature]:font-semibold [&_.signature]:leading-none md:[&_.signature]:text-3xl"
                                        dangerouslySetInnerHTML={{ __html: siteDescription }}
                                    />
                                </div>
                                {SITE_CONFIG.SHOW_CONTRIBUTION_TEXT && (
                                    <div className="block mt-4 text-emerald-600 dark:text-emerald-400">
                                        {siteContributionText.callToAction}
                                        <br />
                                        {siteContributionText.beneficiaries}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {maintenanceMessage !== null ? (
                    <section id="collection" className="mx-auto max-w-2xl space-y-8 py-12 sm:py-16">
                        {kidsLibraryEnabled && (
                            <div className="mx-auto max-w-sm">
                                <KidsPortal />
                            </div>
                        )}
                        <aside
                            aria-labelledby="library-title"
                            className="px-5 py-7 text-center sm:px-10 sm:py-9"
                        >
                            <div aria-hidden="true" className="flex items-center justify-center gap-3 text-sky-700 dark:text-sky-300">
                                <span className="h-px w-16 bg-gradient-to-r from-transparent to-amber-500/80" />
                                <BookOpen className="h-7 w-7" strokeWidth={1.5} />
                                <span className="h-px w-16 bg-gradient-to-l from-transparent to-amber-500/80" />
                            </div>
                            <h2
                                id="library-title"
                                tabIndex={-1}
                                className={`mt-3 scroll-mt-24 text-3xl font-semibold text-sky-800 dark:text-sky-200 sm:text-4xl ${displayFontClass}`}
                            >
                                Avviso ai lettori
                            </h2>
                            <p className="mx-auto mt-3 max-w-[52ch] whitespace-pre-wrap break-words text-pretty text-base leading-7 text-slate-700 dark:text-slate-200 sm:text-lg sm:leading-8">
                                {maintenanceMessage}
                            </p>
                        </aside>
                    </section>
                ) : (
                    <>
                        {/* Collection Section */}
                        <section id="collection" className="w-full py-12 sm:py-16">
                            <div className="w-full container-fluid sm:container">
                                <BookCollectionWrapper genre="Racconti" displayPreviews={SITE_CONFIG.DISPLAY_PREVIEWS.NON_PREVIEW_ONLY} />
                            </div>
                        </section>

                        {/* Previews Collection Section */}
                        <section aria-labelledby="previews-title" className="w-full py-12 sm:py-16">
                            <BookErrorBoundary>
                                <PreviewsCollection genre="Racconti" />
                            </BookErrorBoundary>
                        </section>
                    </>
                )}

            </main>

            <SiteFooter
                className="mt-10"
                decoration={(
                    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" className="AbstractProfile float-anim">
                        <g transform="translate(0 5.5)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" shapeRendering="geometricPrecision" vectorEffect="non-scaling-stroke">
                            {/* Abstract Profile */}
                            <path d="M30 80 Q 25 50 40 40 Q 50 35 50 20" stroke="var(--Abstract-Profile-1)"></path>
                            <g strokeWidth="2" stroke="var(--gold-main)">
                                {/* Sound waves coming from "mouth" area */}
                                <path d="M55 45 Q 65 45 75 35"></path>
                                <path d="M55 55 Q 70 55 85 40" opacity="0.6"></path>
                            </g>
                            <g transform="translate(0 -2.5)" strokeWidth="0">
                                {/* Letters floating up */}
                                <text x="32.5" y="30" fontSize="14" fill="var(--Abstract-Profile-Lb)" opacity="0.675">b</text>
                                <text x="44.5" y="17.5" fontSize="15.5" fill="var(--Abstract-Profile-LA)" opacity="0.675">A</text>
                                <text x="64.5" y="21.5" fontSize="14" fill="var(--Abstract-Profile-Lc)" opacity="0.675">c</text>
                            </g>
                        </g>
                    </svg>
                )}
            />

            {/* Auth Modal */}
            <AuthModal
                open={isAuthModalOpen}
                onOpenChange={setIsAuthModalOpen}
            />
        </>
    );
}
