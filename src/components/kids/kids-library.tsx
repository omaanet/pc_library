'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { Headphones, Home, RefreshCw, Search, Sparkles } from 'lucide-react';
import type { Book } from '@/types';
import { useBookData } from '@/hooks/use-book-data';
import { useAuth } from '@/context/auth-context';
import { AuthModal } from '@/components/auth/auth-modal';
import { RootNav } from '@/components/layout/root-nav';
import { BookCoverPresentation } from '@/components/books/book-cover-presentation';
import { BOOK_SORT_PRESETS } from '@/lib/book-sort';
import { getBookPresentationMode, isAudioAvailable } from '@/lib/book-visibility';
import { SITE_CONFIG } from '@/config/site-config';
import { KIDS_GENRE } from '@/config/kids';
import { cn } from '@/lib/utils';
import { Corneli } from './corneli';
import { KidsLibraryAtmosphere } from './kids-library-atmosphere';
import { KidsBookStage } from './kids-book-stage';

// Hand-tuned offsets give the shelf a gentle, hill-like rhythm instead of a rigid grid.
const LIFTS = [0, 34, 10, 44, 18, 28];
const TILTS = [-3, 2, -1.5, 3, -2.5, 1.5];
const SHAPES = ['kids-blob-a', 'kids-blob-b', 'kids-blob-c'];

// Corneli says something new every time he is tapped.
const CORNELI_LINES = [
    'Ciao, viaggiatore! Scegli un racconto e partiamo insieme.',
    'Ogni racconto è una porta: basta aprirla per arrivare lontano.',
    'Ho camminato per mille sentieri, ma le storie vanno ancora più in là!',
    'Shhh… senti? Dietro quelle copertine qualcuno sta già aspettando.',
    'Non sai quale scegliere? Prova il racconto a sorpresa!',
];

export function KidsLibrary() {
    const { state: { isAuthenticated } } = useAuth();
    const [search, setSearch] = useState('');
    const [audioOnly, setAudioOnly] = useState(false);
    const [selected, setSelected] = useState<Book | null>(null);
    const [authOpen, setAuthOpen] = useState(false);
    const [lineIndex, setLineIndex] = useState(0);
    const [waving, setWaving] = useState(false);

    const { books, isLoading, error, retry } = useBookData({
        genre: KIDS_GENRE,
        displayPreviews: SITE_CONFIG.DISPLAY_PREVIEWS.NON_PREVIEW_ONLY,
        sortPreset: BOOK_SORT_PRESETS.MAIN_LIBRARY,
    });

    const visible = useMemo(() => {
        const term = search.trim().toLowerCase();
        return books.filter(book =>
            getBookPresentationMode(book) !== 'unavailable'
            && (!audioOnly || isAudioAvailable(book))
            && (!term || book.title.toLowerCase().includes(term)));
    }, [books, search, audioOnly]);

    const talk = () => {
        setLineIndex(index => (index + 1) % CORNELI_LINES.length);
        setWaving(true);
        window.setTimeout(() => setWaving(false), 900);
    };

    const surprise = () => {
        if (visible.length === 0) return;
        setSelected(visible[Math.floor(Math.random() * visible.length)]);
    };

    return (
        <>
        <RootNav profileOnly isAuthenticated={isAuthenticated} onAuthClick={() => setAuthOpen(true)} />
        <main className="kids-world kids-page kids-attic">
            <Link href="/" className="kids-chip kids-home-chip" aria-label="Torna al sito principale">
                <Home aria-hidden="true" /> <span>Torna a casa</span>
            </Link>
            <KidsLibraryAtmosphere />

            <section className="kids-hero" aria-labelledby="kids-title">
                <div className="kids-hero-text">
                    <p className="kids-eyebrow">Il mondo di Corneli</p>
                    <h1 id="kids-title" className="kids-title">La soffitta delle storie</h1>
                    <p className="kids-invitation">Tra luci, stelle e piccoli segreti, ogni libro è l’inizio di un’avventura.</p>
                    <button
                        key={lineIndex}
                        type="button"
                        className="kids-speech"
                        onClick={talk}
                        aria-live="polite"
                        aria-label={`Corneli dice: ${CORNELI_LINES[lineIndex]} Tocca per sentire altro.`}
                    >
                        {CORNELI_LINES[lineIndex]}
                    </button>
                </div>
            </section>

            <div className="kids-tools-row">
            <section className="kids-tools" aria-label="Cerca un racconto">
                <label className="kids-search">
                    <Search aria-hidden="true" />
                    <span className="sr-only">Cerca un racconto</span>
                    <input
                        type="search"
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                        placeholder="Cerca un racconto…"
                    />
                </label>
                <button
                    type="button"
                    className={cn('kids-chip kids-toggle', audioOnly && 'is-on')}
                    aria-pressed={audioOnly}
                    onClick={() => setAudioOnly(value => !value)}
                >
                    <Headphones aria-hidden="true" /> <span>Da ascoltare</span>
                </button>
                <button type="button" className="kids-chip kids-surprise" onClick={surprise} disabled={visible.length === 0}>
                    <Sparkles aria-hidden="true" /> <span>Racconto a sorpresa</span>
                </button>
            </section>
                <button type="button" className={cn('kids-hero-corneli-button', waving && 'is-waving')} onClick={talk} aria-label="Fai parlare Corneli">
                    <Corneli className="kids-hero-corneli" alt="" />
                </button>
            </div>

            <section className="kids-path" aria-label="I racconti" aria-busy={isLoading}>
                <div className="kids-shelf-heading"><span aria-hidden="true">✦</span><h2>Scegli una storia, apri un mondo</h2><span aria-hidden="true">✦</span></div>
                {isLoading && books.length === 0 ? (
                    <ul className="kids-shelf" aria-hidden="true">
                        {[0, 1, 2, 3].map(i => (
                            <li key={i} className="kids-island kids-island-loading" style={{ ['--lift' as string]: `${LIFTS[i]}px` } as CSSProperties}>
                                <div className={cn('kids-cover', SHAPES[i % 3])} />
                            </li>
                        ))}
                    </ul>
                ) : error ? (
                    <div className="kids-message">
                        <Corneli className="kids-message-corneli" alt="" />
                        <p>Oh no, i racconti si sono nascosti!</p>
                        <button type="button" className="kids-bubble kids-bubble-sky" onClick={() => void retry()}>
                            <RefreshCw aria-hidden="true" /> Riprova
                        </button>
                    </div>
                ) : visible.length === 0 ? (
                    <div className="kids-message">
                        <Corneli className="kids-message-corneli" alt="" />
                        <p>
                            {books.length === 0
                                ? 'Nuovi racconti stanno per arrivare. Torna presto!'
                                : 'Non trovo nessun racconto così. Prova un’altra parola.'}
                        </p>
                    </div>
                ) : (
                    <ul className="kids-shelf">
                        {visible.map((book, index) => (
                            <li
                                key={book.id}
                                className="kids-island"
                                style={{
                                    ['--lift' as string]: `${LIFTS[index % LIFTS.length]}px`,
                                    ['--tilt' as string]: `${TILTS[index % TILTS.length]}deg`,
                                    ['--bob-delay' as string]: `${(index % 5) * -1.1}s`,
                                } as CSSProperties}
                            >
                                <button type="button" className="kids-island-button" onClick={() => setSelected(book)} aria-label={`Scopri: ${book.title}`}>
                                    <span className={cn('kids-cover', SHAPES[index % SHAPES.length])}>
                                        <BookCoverPresentation
                                            book={book}
                                            size="grid"
                                            preserveAspectRatio
                                            loading={index < 4 ? 'eager' : 'lazy'}
                                            alt=""
                                            showBadges={false}
                                            className="kids-cover-inner"
                                            imageClassName="h-auto w-full"
                                        />
                                    </span>
                                    <span className="kids-island-ground" aria-hidden="true" />
                                    <span className="kids-ribbon">
                                        {isAudioAvailable(book) && <Headphones aria-hidden="true" />}
                                        <span className="kids-ribbon-title">{book.title}</span>
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            {selected && (
                <KidsBookStage
                    book={selected}
                    isAuthenticated={isAuthenticated}
                    onClose={() => setSelected(null)}
                    onLogin={() => setAuthOpen(true)}
                />
            )}
            <AuthModal open={authOpen} onOpenChange={setAuthOpen} contentClassName="kids-auth-modal" overlayClassName="kids-auth-overlay" />
        </main>
        </>
    );
}
