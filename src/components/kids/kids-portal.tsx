'use client';

import { useCallback, useRef, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CORNELI_IMAGE, KIDS_ROUTES } from '@/config/kids';
import { displayFontClass } from '@/config/fonts';
import { TEAR_CLIP, TEAR_FIBERS, TEAR_PATH } from './kids-tear-shape';
import '@/styles/kids.css';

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
                className="kids-world kids-strip"
                aria-label="Entra nel mondo di Cornelio Giramondo: racconti per bambini"
            >
                <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
                    <defs>
                        <clipPath id="kids-tear-clip" clipPathUnits="objectBoundingBox"><path d={TEAR_CLIP} /></clipPath>
                    </defs>
                </svg>
                <span className="kids-strip-glow" aria-hidden="true">
                    <span className="kids-strip-scene">
                        <svg viewBox="0 0 24 24" className="kids-strip-star kids-strip-star-a" fill="currentColor"><path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z" /></svg>
                        <svg viewBox="0 0 24 24" className="kids-strip-star kids-strip-star-b" fill="currentColor"><path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z" /></svg>
                        <svg viewBox="0 0 24 24" className="kids-strip-star kids-strip-star-c" fill="currentColor"><path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z" /></svg>
                        <span className="kids-strip-cloud kids-strip-cloud-a" />
                        <span className="kids-strip-cloud kids-strip-cloud-b" />
                        <span className="kids-strip-hill kids-strip-hill-back" />
                        <span className="kids-strip-hill kids-strip-hill-front" />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={CORNELI_IMAGE} alt="" className="kids-strip-corneli" draggable={false} />
                    </span>
                </span>
                <svg viewBox="0 0 600 100" preserveAspectRatio="none" className="kids-strip-edge" aria-hidden="true">
                    <path d={TEAR_PATH} className="kids-strip-edge-shadow" />
                    <path d={TEAR_PATH} className="kids-strip-edge-paper" />
                    <path d={TEAR_FIBERS} className="kids-strip-edge-fibers" />
                </svg>
                <span className="kids-strip-label">
                    <span className={`kids-strip-title ${displayFontClass}`}>Il mondo di Cornelio</span>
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
