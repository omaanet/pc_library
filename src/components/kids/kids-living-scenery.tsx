'use client';

import { useEffect, useId, useRef } from 'react';

// These regions follow the water and foliage in the 1536 × 1024 illustration.
// Every animated patch uses the original painting, so it retains its texture
// and stays registered to the same scene at every viewport aspect ratio.
const WATER = 'M250 548 Q315 547 370 554 L469 568 L540 554 L591 569 L678 563 L735 575 L705 599 L611 625 L662 649 L721 656 L778 680 L831 679 L877 668 L915 685 L969 688 L1006 706 L1034 735 L1021 755 L975 778 L912 781 L886 805 L906 827 L956 838 L978 862 L950 879 L907 868 L875 847 L851 821 L864 791 L900 769 L962 760 L993 738 L980 720 L943 709 L887 706 L861 717 L819 711 L795 706 L752 711 L717 701 L679 713 L631 705 L587 715 L535 743 L503 777 L484 815 L442 843 L405 868 L363 857 L327 833 L307 790 L281 746 L271 689 L233 662 L251 620 L283 593 Z';
const LEAVES_LEFT = 'M104 0 L335 0 L319 61 L265 110 L219 136 L202 197 L176 213 L166 269 L151 302 L147 360 L125 409 L100 440 L96 375 L106 308 L104 247 L119 188 L123 124 L106 67 Z';
const LEAVES_RIGHT = 'M1225 0 L1412 0 L1441 60 L1432 117 L1456 160 L1424 204 L1450 266 L1435 319 L1465 366 L1450 426 L1466 487 L1438 549 L1423 613 L1387 681 L1370 753 L1314 845 L1297 835 L1325 762 L1339 695 L1370 635 L1393 574 L1401 511 L1407 462 L1385 408 L1385 353 L1368 308 L1396 254 L1376 204 L1373 147 L1328 110 L1309 72 L1256 58 Z';
const TREE_GROVES = 'M1040 585 L1102 575 L1130 633 L1120 678 L1060 680 Z M706 644 L755 633 L789 672 L777 713 L714 705 Z M380 641 L436 637 L469 687 L452 716 L399 704 Z M1160 690 L1220 669 L1250 719 L1244 765 L1185 774 Z';
const FOLIAGE = [
    { path: LEAVES_LEFT, x: 70, y: 0, width: 280, height: 460 },
    { path: LEAVES_RIGHT, x: 1220, y: 0, width: 280, height: 870 },
    { path: TREE_GROVES, x: 370, y: 570, width: 900, height: 220 },
];

export function KidsLivingScenery({ paused }: { paused: boolean }) {
    const svgRef = useRef<SVGSVGElement>(null);
    const id = useId().replace(/:/g, '');
    const waterId = `${id}-water`;
    const waterFilter = `${id}-ripples`;
    const lampId = `${id}-lamp`;

    useEffect(() => {
        const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => {
            const svg = svgRef.current;
            if (!svg) return;
            if (paused || preference.matches || document.hidden) svg.pauseAnimations();
            else svg.unpauseAnimations();
        };
        update();
        preference.addEventListener('change', update);
        document.addEventListener('visibilitychange', update);
        return () => {
            preference.removeEventListener('change', update);
            document.removeEventListener('visibilitychange', update);
        };
    }, [paused]);

    return (
        <svg ref={svgRef} className="atlas-living-scenery" viewBox="0 0 1536 1024" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
            <defs>
                <clipPath id={waterId}><path d={WATER} /></clipPath>
                <filter id={waterFilter} x="200" y="520" width="860" height="380" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                    <feTurbulence type="fractalNoise" baseFrequency="0.012 0.055" numOctaves="1" seed="8" result="waves">
                        <animate attributeName="baseFrequency" values="0.012 0.055;0.014 0.07;0.012 0.055" dur="9s" repeatCount="indefinite" />
                    </feTurbulence>
                    <feDisplacementMap in="SourceGraphic" in2="waves" scale="5" xChannelSelector="R" yChannelSelector="G" />
                </filter>
                {FOLIAGE.map((region, i) => (
                    <g key={i}>
                        <clipPath id={`${id}-leaves-${i}`}><path d={region.path} /></clipPath>
                        {/* Tight filter bounds avoid processing the empty sky between trees. */}
                        <filter id={`${id}-breeze-${i}`} x={region.x} y={region.y} width={region.width} height={region.height} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                            <feTurbulence type="fractalNoise" baseFrequency="0.025 0.018" numOctaves="1" seed={4 + i} result="wind" />
                            <feDisplacementMap in="SourceGraphic" in2="wind" scale="0" xChannelSelector="R" yChannelSelector="G">
                                <animate attributeName="scale" values="0;6;0;-4;0" dur={`${7 + i}s`} repeatCount="indefinite" />
                            </feDisplacementMap>
                        </filter>
                    </g>
                ))}
                <radialGradient id={lampId}><stop stopColor="#ffe5a3" stopOpacity=".65" /><stop offset="1" stopColor="#ffce6a" stopOpacity="0" /></radialGradient>
                <image id={`${id}-day`} className="atlas-day-image" href="/bambini/atlas-world.webp" width="1536" height="1024" />
                <image id={`${id}-night`} href="/bambini/atlas-world-night.webp" width="1536" height="1024" />
            </defs>
            <g className="atlas-moving-water" clipPath={`url(#${waterId})`}>
                <g filter={`url(#${waterFilter})`}>
                    <use href={`#${id}-day`} />
                    <use className="atlas-living-night" href={`#${id}-night`} />
                </g>
            </g>
            {FOLIAGE.map((_, i) => (
                <g key={i} className="atlas-moving-foliage" clipPath={`url(#${id}-leaves-${i})`}>
                    <g filter={`url(#${id}-breeze-${i})`}>
                        <use href={`#${id}-day`} />
                        <use className="atlas-living-night" href={`#${id}-night`} />
                    </g>
                </g>
            ))}
            <g className="atlas-water-reflections" clipPath={`url(#${waterId})`} fill="none" stroke="#fff8cf" strokeWidth="1.6" strokeLinecap="round">
                {Array.from({ length: 12 }, (_, i) => {
                    const x = 280 + (i * 71) % 300;
                    const y = 570 + i * 20;
                    return <path key={i} d={`M${x} ${y} q12 -3 28 0 t30 0`} style={{ animationDelay: `${-i * .7}s` }} />;
                })}
            </g>
            <g className="atlas-lantern-light" fill={`url(#${lampId})`}>
                <ellipse cx="48" cy="100" rx="45" ry="65" /><ellipse cx="1493" cy="225" rx="42" ry="70" /><ellipse cx="1515" cy="485" rx="45" ry="65" />
            </g>
        </svg>
    );
}
