'use client';

import { useMemo, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { BookOpen, Compass, Headphones, Home, Images, Pause, Play, RefreshCw, Search, Sparkles } from 'lucide-react';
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
import { Corneli } from './corneli';
import { KidsLibraryAtmosphere } from './kids-library-atmosphere';
import { KidsBookStage } from './kids-book-stage';
import { KidsLivingScenery } from './kids-living-scenery';
import '@/styles/kids-atlas.css';

const GREETINGS = [
    'Pronti a partire?',
    'Scegli una storia!',
    'Si parte insieme!',
    'Ti va un’avventura?',
];

export function KidsLibrary() {
    const { state: { isAuthenticated } } = useAuth();
    const [search, setSearch] = useState('');
    const [audioOnly, setAudioOnly] = useState(false);
    const [selected, setSelected] = useState<Book | null>(null);
    const [authOpen, setAuthOpen] = useState(false);
    const [lineIndex, setLineIndex] = useState(0);
    const [night, setNight] = useState(0);
    const [paused, setPaused] = useState(false);
    const [libraryBackground, setLibraryBackground] = useState(false);
    const returnFocus = useRef<HTMLElement | null>(null);
    const openingAuth = useRef(false);
    const bookElements = useRef(new Map<Book['id'], HTMLButtonElement>());
    const { books, isLoading, isInitialLoad, error, retry } = useBookData({
        genre: KIDS_GENRE,
        displayPreviews: SITE_CONFIG.DISPLAY_PREVIEWS.NON_PREVIEW_ONLY,
        sortPreset: BOOK_SORT_PRESETS.MAIN_LIBRARY,
    });
    const visible = useMemo(() => {
        const term = search.trim().toLocaleLowerCase('it');
        return books.filter(book => getBookPresentationMode(book) !== 'unavailable'
            && (!audioOnly || isAudioAvailable(book))
            && (!term || book.title.toLocaleLowerCase('it').includes(term)));
    }, [books, search, audioOnly]);

    function selectBook(book: Book) {
        returnFocus.current = document.activeElement as HTMLElement | null;
        setSelected(book);
    }
    function restoreFocus(event: Event) {
        event.preventDefault();
        if (openingAuth.current) {
            openingAuth.current = false;
            setAuthOpen(true);
        } else returnFocus.current?.focus();
    }
    function openAuth() {
        // Let the journal release its focus scope before authentication opens.
        openingAuth.current = true;
        setSelected(null);
    }

    return (
        <>
            <RootNav profileOnly isAuthenticated={isAuthenticated} onAuthClick={() => { returnFocus.current = document.activeElement as HTMLElement; setAuthOpen(true); }} />
            <main className="kids-world kids-atlas" data-night={night > 0.5} data-paused={paused} data-library-background={libraryBackground} style={{ '--night-opacity': night } as CSSProperties}>
                <div className="atlas-environment" aria-hidden="true">
                    <div className="atlas-environment-day" />
                    <div className="atlas-environment-night" />
                    {!libraryBackground && <KidsLivingScenery paused={paused} />}
                    <div className="atlas-environment-haze" />
                    <span className="atlas-cloudlet atlas-cloudlet-one" /><span className="atlas-cloudlet atlas-cloudlet-two" />
                    <div className="atlas-fireflies">{Array.from({ length: 9 }, (_, i) => <span key={i} style={{ left: `${8 + i * 10}%`, top: `${25 + (i * 13) % 65}%`, animationDelay: `${-i * 2.1}s` }} />)}</div>
                </div>
                <a href="#atlas-stories" className="atlas-skip">Vai alle storie</a>
                <div className="atlas-topbar">
                    <Link href="/" className="atlas-home"><Home aria-hidden="true" /><span>Torna a casa</span></Link>
                </div>
                <section className="atlas-welcome" aria-labelledby="atlas-title">
                    {/* Preload the scenery while the fixed environment supplies the full world. */}
                    <link rel="preload" as="image" href="/bambini/atlas-world.webp" />
                    <div className="atlas-night-sky" aria-hidden="true"><span>✧</span><span>✦</span><span>☾</span><span>✧</span><span>✦</span></div>
                    <div className="atlas-welcome-copy">
                        <p className="atlas-eyebrow"><span aria-hidden="true">✦</span> Il mondo di Cornelio Giramondo</p>
                        <h1 id="atlas-title">L’atlante<br />delle <em>storie</em><span aria-hidden="true">.</span></h1>
                        <p className="atlas-intro">Una storia, mille mondi da esplorare.</p>
                    </div>
                    <div className="atlas-guide">
                        <p className="atlas-greeting" aria-live="polite" aria-atomic="true">{GREETINGS[lineIndex]}</p>
                        <button className="atlas-cornelio" type="button" onClick={() => setLineIndex(index => (index + 1) % GREETINGS.length)} aria-label="Saluta Cornelio Giramondo e scopri un nuovo messaggio"><Corneli alt="" className="atlas-character" /></button>
                        <span className="atlas-guide-caption">Cornelio Giramondo <span>narratore di storie, viaggiatore di mondi</span></span>
                    </div>
                </section>
                <div className="atlas-scene-controls">
                    <KidsLibraryAtmosphere onLightChange={setNight} paused={paused} />
                    <button className="atlas-motion-control" type="button" onClick={() => setPaused(value => !value)} aria-pressed={paused} aria-label={paused ? 'Riprendi la magia' : 'Pausa la magia'} title={paused ? 'Riprendi la magia' : 'Pausa la magia'}>{paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}</button>
                    <button className="atlas-background-toggle" type="button" onClick={() => setLibraryBackground(value => !value)} aria-pressed={libraryBackground} aria-label="Sfondo della biblioteca" title={libraryBackground ? 'Mostra la mappa' : 'Mostra la biblioteca'}><Images aria-hidden="true" /></button>
                </div>
                <section id="atlas-stories" className="atlas-stories" aria-label="I racconti" aria-busy={isLoading || isInitialLoad}>
                    <div className="atlas-tools">
                        <div className="atlas-filters" role="group" aria-label="Scegli i racconti">
                            <button type="button" aria-pressed={!audioOnly} onClick={() => setAudioOnly(false)}><BookOpen aria-hidden="true" /> Tutte le storie</button>
                            <button type="button" aria-pressed={audioOnly} onClick={() => setAudioOnly(true)}><Headphones aria-hidden="true" /> Da ascoltare</button>
                        </div>
                        <button type="button" className="atlas-surprise" disabled={visible.length === 0} onClick={() => selectBook(visible[Math.floor(Math.random() * visible.length)])}><Sparkles aria-hidden="true" /> Scegli tu, Cornelio!</button>
                        <label className="atlas-search"><Search aria-hidden="true" /><span className="sr-only">Cerca un racconto</span><input type="search" placeholder="Cerchi una storia?" value={search} onChange={event => setSearch(event.target.value)} /></label>
                    </div>
                    <p className="atlas-legend" aria-hidden="true">
                        <span><i className="atlas-ribbon atlas-ribbon-read" /> si legge</span>
                        <span><i className="atlas-ribbon atlas-ribbon-listen" /> si ascolta</span>
                    </p>
                    <p className="sr-only" role="status">{!isLoading && !isInitialLoad && !error ? `${visible.length} racconti disponibili` : ''}</p>
                    <div className="atlas-map">
                        {(isLoading || isInitialLoad) && books.length === 0 ? (
                            <div className="atlas-message" role="status"><Compass aria-hidden="true" /><p>Cornelio sta preparando le storie…</p></div>
                        ) : error ? (
                            <div className="atlas-message" role="alert"><Compass aria-hidden="true" /><h3>Le storie si sono nascoste!</h3><p>Riproviamo a cercarle insieme?</p><button type="button" className="atlas-start" onClick={() => void retry()}><RefreshCw aria-hidden="true" /> Riprova</button></div>
                        ) : visible.length === 0 ? (
                            <div className="atlas-message"><BookOpen aria-hidden="true" /><h3>{books.length === 0 ? 'Le prossime avventure stanno arrivando' : 'Qui non ci sono ancora storie'}</h3><p>{books.length === 0 ? 'Torna presto a trovare Cornelio!' : 'Prova un altro titolo o torna a tutte le storie.'}</p>{books.length > 0 && <button type="button" className="atlas-start" onClick={() => { setSearch(''); setAudioOnly(false); }}>Mostra tutte le storie</button>}</div>
                        ) : (
                            <ul className="atlas-trail" aria-label="I racconti">
                                {visible.map((book, index) => {
                                    const mode = getBookPresentationMode(book);
                                    const canRead = mode === 'reading-only' || mode === 'reading-and-audio';
                                    const canListen = mode === 'audio-only' || mode === 'reading-and-audio';
                                    const kindLabel = canRead && canListen ? 'da leggere e da ascoltare' : canListen ? 'da ascoltare' : 'da leggere';
                                    return (
                                        <li key={book.id} className="atlas-stop" style={{ '--book-tilt': `${[-4, 3, -2, 4][index % 4]}deg` } as CSSProperties}>
                                            <button ref={element => { if (element) bookElements.current.set(book.id, element); else bookElements.current.delete(book.id); }} type="button" className="atlas-book" onClick={() => selectBook(book)} aria-label={`Scopri: ${book.title} (${kindLabel})`}>
                                                <span className="atlas-book-stage">
                                                    <span className="atlas-book-cover">
                                                        <BookCoverPresentation
                                                            book={book}
                                                            size="grid"
                                                            preserveAspectRatio
                                                            loading={index < 4 ? 'eager' : 'lazy'}
                                                            alt=""
                                                            showBadges={false}
                                                            className="atlas-cover-inner"
                                                            imageClassName="h-auto w-full"
                                                            /* Bookmark ribbons identify reading and listening (see the legend above). */
                                                            overlay={(
                                                                <span className="atlas-ribbons" aria-hidden="true">
                                                                    {canRead && <span className="atlas-ribbon atlas-ribbon-read" />}
                                                                    {canListen && <span className="atlas-ribbon atlas-ribbon-listen" />}
                                                                </span>
                                                            )}
                                                        />
                                                    </span>
                                                </span>
                                                <span className="atlas-book-title">{book.title}</span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>
                    <footer className="atlas-footer"><span aria-hidden="true">✦</span><p>Ogni storia è un piccolo viaggio.<br /><strong>Il prossimo comincia con te.</strong></p><span aria-hidden="true">✦</span></footer>
                </section>
                {selected && <KidsBookStage book={selected} source={bookElements.current.get(selected.id) ?? null} night={night} isAuthenticated={isAuthenticated} onClose={() => setSelected(null)} onLogin={openAuth} onCloseAutoFocus={restoreFocus} />}
                <AuthModal open={authOpen} onOpenChange={open => { setAuthOpen(open); if (!open) requestAnimationFrame(() => returnFocus.current?.focus()); }} contentClassName="kids-auth-modal" overlayClassName="kids-auth-overlay" />
            </main>
        </>
    );
}
