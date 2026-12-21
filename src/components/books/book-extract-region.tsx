'use client';

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import type { BookDialogProps } from './use-book-dialog';

function ExtractPlaceholder() {
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const timer = window.setTimeout(() => setVisible(true), 150);
        return () => window.clearTimeout(timer);
    }, []);

    return (
        <div role="status" className="mx-auto flex h-[88px] max-w-[66ch] flex-col justify-center px-5">
            {visible && (
                <>
                    <span className="sr-only">Caricamento estratto</span>
                    <div className="space-y-2 motion-safe:animate-pulse" aria-hidden="true">
                        <div className="h-2.5 rounded-full bg-foreground/10" />
                        <div className="h-2.5 w-11/12 rounded-full bg-foreground/10" />
                        <div className="h-2.5 w-2/3 rounded-full bg-foreground/10" />
                    </div>
                </>
            )}
        </div>
    );
}

export function BookExtractRegion({ detail, children }: {
    detail: BookDialogProps['detail'];
    children: ReactNode;
}) {
    const region = useRef<HTMLDivElement>(null);
    const pendingHeight = useRef(0);

    useLayoutEffect(() => {
        const node = region.current;
        if (!node) return;
        if (detail) {
            pendingHeight.current = node.offsetHeight;
            return;
        }
        const from = pendingHeight.current;
        pendingHeight.current = 0;
        if (!from || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        // Only animate the visible portion, even for a chapter several screens long.
        const to = Math.min(node.offsetHeight, window.innerHeight);
        const animation = node.animate([
            { height: `${from}px`, opacity: 0 },
            { height: `${to}px`, opacity: 1 },
        ], { duration: 200, easing: 'ease-out' });
        return () => animation.cancel();
    }, [detail]);

    return (
        <div ref={region} className="shrink-0 overflow-hidden" aria-busy={detail === 'loading'}>
            {detail === 'loading' ? <ExtractPlaceholder /> : detail ? (
                <div className="flex min-h-[88px] flex-wrap items-center justify-center gap-3 p-3 text-sm">
                    <span role="alert">Impossibile aggiornare il libro.</span>
                    <Button type="button" variant="outline" onClick={detail.retry}>Riprova</Button>
                </div>
            ) : children}
        </div>
    );
}
