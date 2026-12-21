'use client';

import { useCallback, useRef, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, BookOpen } from 'lucide-react';
import { CORNELI_BUST_IMAGE, KIDS_ROUTES } from '@/config/kids';
import { displayFontClass, kidsFont } from '@/config/fonts';
import { TEAR_CLIP, TEAR_FIBERS, TEAR_PATH } from './kids-tear-shape';
import '@/styles/kids.css';

const STAR = 'M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z';

export function KidsPortal() {
    const router = useRouter();
    const [wipe, setWipe] = useState<{ x: number; y: number } | null>(null);
    const navigating = useRef(false);

    const enter = useCallback((event: MouseEvent<HTMLAnchorElement>) => {
        // Let the browser handle modified clicks (new tab etc.).
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        if (navigating.current) return;
        navigating.current = true;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            router.push(KIDS_ROUTES.library);
            return;
        }
        setWipe({ x: event.clientX, y: event.clientY });
        window.setTimeout(() => router.push(KIDS_ROUTES.library), 620);
    }, [router]);

    return (
        <>
            <Link
                href={KIDS_ROUTES.library}
                onClick={enter}
                prefetch
                className={`${kidsFont.variable} kids-world kids-strip`}
                aria-label="Racconti per bambini: entra nel mondo di Cornelio Giramondo"
            >
                <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
                    <defs>
                        <clipPath id="kids-tear-clip" clipPathUnits="objectBoundingBox"><path d={TEAR_CLIP} /></clipPath>
                    </defs>
                </svg>
                <span className="kids-strip-glow" aria-hidden="true">
                    <span className="kids-strip-scene">
                        <svg viewBox="0 0 24 24" className="kids-strip-star kids-strip-star-a" fill="currentColor"><path d={STAR} /></svg>
                        <svg viewBox="0 0 24 24" className="kids-strip-star kids-strip-star-b" fill="currentColor"><path d={STAR} /></svg>
                        <svg viewBox="0 0 24 24" className="kids-strip-star kids-strip-star-c" fill="currentColor"><path d={STAR} /></svg>
                        <svg viewBox="0 0 24 24" className="kids-strip-star kids-strip-star-d" fill="currentColor"><path d={STAR} /></svg>
                        <svg viewBox="0 0 24 24" className="kids-strip-moon" fill="currentColor"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" /></svg>
                        <span className="kids-strip-hill kids-strip-hill-back" />
                        <span className="kids-strip-hill kids-strip-hill-front" />
                    </span>
                </span>
                <svg viewBox="0 0 600 100" preserveAspectRatio="none" className="kids-strip-edge" aria-hidden="true">
                    <path d={TEAR_PATH} className="kids-strip-edge-shadow" />
                    <path d={TEAR_PATH} className="kids-strip-edge-paper" />
                    <path d={TEAR_FIBERS} className="kids-strip-edge-fibers" />
                </svg>
                {/* The host leans out of the tear, in front of the paper edge. */}
                <span className="kids-strip-host" aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={CORNELI_BUST_IMAGE} alt="" width={297} height={264} decoding="async" className="kids-strip-corneli" draggable={false} />
                </span>
                <span className="kids-strip-label" aria-hidden="true">
                    <span className="kids-strip-text">
                        <span className="kids-strip-eyebrow"><BookOpen aria-hidden="true" />Racconti per bambini</span>
                        <span className={`kids-strip-title ${displayFontClass}`}>Il mondo di Cornelio</span>
                    </span>
                    <span className="kids-strip-go"><ArrowRight aria-hidden="true" /></span>
                </span>
            </Link>
            {wipe && (
                <div
                    className="kids-wipe"
                    aria-hidden="true"
                    style={{ ['--kids-wipe-x' as string]: `${wipe.x}px`, ['--kids-wipe-y' as string]: `${wipe.y}px` }}
                />
            )}
        </>
    );
}
