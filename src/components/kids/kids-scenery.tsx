/**
 * Decorative background of the kids world, grouped in far (stars, sun/moon), mid (clouds, balloon,
 * birds, fireflies) and near (hills, trees, grass) layers. The layers are static: only the
 * individual elements animate. Purely ornamental (aria-hidden); all motion is disabled by
 * `prefers-reduced-motion` in kids.css.
 */
const STARS = [
    { x: 8, y: 12, s: 14, d: 0 }, { x: 22, y: 6, s: 10, d: 1.2 }, { x: 41, y: 16, s: 12, d: 2.1 },
    { x: 63, y: 8, s: 16, d: 0.6 }, { x: 78, y: 18, s: 10, d: 1.8 }, { x: 91, y: 9, s: 13, d: 2.6 },
    { x: 14, y: 34, s: 9, d: 1.5 }, { x: 87, y: 38, s: 11, d: 0.3 },
];

// Small wandering lights: fireflies at night, tiny butterflies by day.
const FLIES = [
    { x: 12, y: 46, dx: 36, dy: -28, t: 9, d: 0 }, { x: 28, y: 62, dx: -30, dy: -22, t: 11, d: -3 },
    { x: 47, y: 54, dx: 26, dy: 30, t: 10, d: -5 }, { x: 66, y: 68, dx: -34, dy: -26, t: 12, d: -2 },
    { x: 82, y: 50, dx: 30, dy: 24, t: 9.5, d: -6 }, { x: 92, y: 72, dx: -26, dy: -30, t: 11.5, d: -4 },
];

const BIRDS = [
    { y: 14, t: 38, d: 0, s: 1 }, { y: 22, t: 52, d: -18, s: 0.75 }, { y: 31, t: 46, d: -30, s: 0.6 },
];

function Cloud({ className }: { className: string }) {
    return (
        <svg viewBox="0 0 220 90" className={`kids-cloud ${className}`} fill="currentColor">
            <path d="M40 80c-20 0-34-10-34-24s12-24 30-24c3-18 20-30 40-30 18 0 32 8 38 22 4-3 10-5 16-5 16 0 28 11 28 26s-12 25-28 25z" />
        </svg>
    );
}

function Grass({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 120 70" className={`kids-grass ${className ?? ''}`} fill="none" strokeLinecap="round">
            <path d="M20 70C18 48 12 32 6 22" strokeWidth="5" />
            <path d="M40 70C40 44 38 24 36 6" strokeWidth="5" />
            <path d="M60 70C64 46 72 30 84 18" strokeWidth="5" />
            <path d="M82 70C84 52 92 40 108 34" strokeWidth="5" />
        </svg>
    );
}

function Tree({ className }: { className: string }) {
    return (
        <svg viewBox="0 0 80 120" className={`kids-tree ${className}`} aria-hidden="true">
            <rect x="35" y="70" width="10" height="46" rx="5" className="kids-tree-trunk" />
            <circle cx="40" cy="46" r="30" className="kids-tree-crown" />
            <circle cx="24" cy="62" r="18" className="kids-tree-crown" />
            <circle cx="58" cy="60" r="20" className="kids-tree-crown kids-tree-crown-light" />
        </svg>
    );
}

function Balloon() {
    return (
        <div className="kids-balloon">
            <svg viewBox="0 0 80 110" className="kids-balloon-art">
                <path d="M40 4C20 4 6 20 6 38c0 16 12 28 22 36h24c10-8 22-20 22-36C74 20 60 4 40 4z" className="kids-balloon-body" />
                <path d="M40 4c-12 10-16 28-12 70h6C30 40 32 20 40 4zM40 4c12 10 16 28 12 70h-6C50 40 48 20 40 4z" className="kids-balloon-stripe" />
                <path d="M28 74l6 18M52 74l-6 18" className="kids-balloon-rope" />
                <rect x="32" y="92" width="16" height="12" rx="3" className="kids-balloon-basket" />
            </svg>
        </div>
    );
}

export function KidsScenery() {
    return (
        <div className="kids-scenery" aria-hidden="true">
            <div className="kids-depth kids-depth-far">
                <span className="kids-sun" />
                {STARS.map((star, i) => (
                    <svg
                        key={i}
                        viewBox="0 0 24 24"
                        className="kids-star"
                        style={{ left: `${star.x}%`, top: `${star.y}%`, width: star.s, height: star.s, animationDelay: `${star.d}s` }}
                        fill="currentColor"
                    >
                        <path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z" />
                    </svg>
                ))}
                <span className="kids-shooting-star" />
            </div>

            <div className="kids-depth kids-depth-mid">
                <Cloud className="kids-cloud-a" />
                <Cloud className="kids-cloud-b" />
                <Cloud className="kids-cloud-c" />
                <Balloon />
                {BIRDS.map((bird, i) => (
                    <svg
                        key={i}
                        viewBox="0 0 30 14"
                        className="kids-bird"
                        style={{ top: `${bird.y}%`, width: `${1.6 * bird.s}rem`, animationDuration: `${bird.t}s`, animationDelay: `${bird.d}s` }}
                        fill="none"
                        strokeLinecap="round"
                    >
                        <path className="kids-bird-wing" d="M2 10Q8 0 15 9Q22 0 28 10" strokeWidth="2.4" />
                    </svg>
                ))}
                {FLIES.map((fly, i) => (
                    <span
                        key={i}
                        className="kids-fly"
                        style={{
                            left: `${fly.x}%`,
                            top: `${fly.y}%`,
                            ['--dx' as string]: `${fly.dx}px`,
                            ['--dy' as string]: `${fly.dy}px`,
                            animationDuration: `${fly.t}s`,
                            animationDelay: `${fly.d}s`,
                        }}
                    />
                ))}
            </div>

            <div className="kids-depth kids-depth-near">
                <svg viewBox="0 0 1440 220" preserveAspectRatio="none" className="kids-hills">
                    <path className="kids-hill-back" d="M0 120C180 40 360 40 560 110s420 70 560-10 220-40 320 20v100H0z" />
                    <path className="kids-hill-front" d="M0 170C220 110 420 120 640 168s460 30 800-50v102H0z" />
                </svg>
                <Tree className="kids-tree-a" />
                <Tree className="kids-tree-b" />
                <Tree className="kids-tree-c" />
                <Grass className="kids-grass-a" />
                <Grass className="kids-grass-b" />
                <Grass className="kids-grass-c" />
            </div>
        </div>
    );
}
