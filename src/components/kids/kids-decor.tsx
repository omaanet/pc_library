/** Tiny ornaments planted on each book island; picked deterministically from the book's position. */
export function KidsDecor({ kind }: { kind: number }) {
    const variant = ((kind % 4) + 4) % 4;
    return (
        <svg viewBox="0 0 48 56" className={`kids-decor kids-decor-${variant}`} aria-hidden="true">
            {variant === 0 && (
                <>
                    <rect x="21" y="30" width="6" height="24" rx="3" className="kids-decor-wood" />
                    <circle cx="24" cy="20" r="14" className="kids-decor-leaf" />
                    <circle cx="14" cy="30" r="8" className="kids-decor-leaf" />
                </>
            )}
            {variant === 1 && (
                <>
                    <rect x="20" y="34" width="8" height="20" rx="4" className="kids-decor-stem" />
                    <path d="M4 36c0-16 12-24 20-24s20 8 20 24z" className="kids-decor-cap" />
                    <circle cx="16" cy="28" r="3" className="kids-decor-dot" />
                    <circle cx="30" cy="22" r="3.5" className="kids-decor-dot" />
                    <circle cx="35" cy="31" r="2.5" className="kids-decor-dot" />
                </>
            )}
            {variant === 2 && (
                <>
                    <path d="M24 54V26" className="kids-decor-stalk" />
                    <circle cx="24" cy="18" r="5" className="kids-decor-heart" />
                    {[0, 72, 144, 216, 288].map(angle => (
                        <ellipse key={angle} cx="24" cy="8" rx="4.6" ry="7" className="kids-decor-petal" transform={`rotate(${angle} 24 18)`} />
                    ))}
                    <path d="M24 44c-8-2-10-8-10-8s8 0 10 8z" className="kids-decor-leaf" />
                </>
            )}
            {variant === 3 && (
                <>
                    <rect x="8" y="30" width="32" height="24" rx="3" className="kids-decor-wall" />
                    <path d="M4 32L24 12l20 20z" className="kids-decor-roof" />
                    <rect x="20" y="40" width="9" height="14" rx="4.5" className="kids-decor-door" />
                    <rect x="12" y="36" width="6" height="6" rx="1.5" className="kids-decor-window" />
                </>
            )}
        </svg>
    );
}
