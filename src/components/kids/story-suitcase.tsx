'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { kidsFont } from '@/config/fonts';
import { KIDS_ROUTES } from '@/config/kids';
import { LivingLandscape } from './living-landscape';
import styles from './story-suitcase.module.css';

function Scenery() {
    return (
        <div className={styles.scene} aria-hidden="true">
            <LivingLandscape />
            <svg className={styles.balloon} viewBox="0 0 100 130" fill="#ffca55" stroke="#763215" strokeWidth="1.6">
                <path d="M37 92l5 22h16l5-22M50 95v20" fill="none" />
                <path d="M38 109h24l-3 15H41z" fill="#b56124" />
                <path d="M39 113h22m-21 6h20M45 113v10m10-10v10" />
                <path d="M38 97C34 78 4 73 4 44a46 41 0 0 1 92 0C96 73 66 78 62 97Z" />
                <path fill="#d64524" d="M50 3C10 10 5 48 30 76L42 97H38C34 78 4 73 4 44A46 41 0 0 1 50 3M50 3C90 10 95 48 70 76L58 97H62C66 78 96 73 96 44A46 41 0 0 0 50 3M50 3Q27 30 46 97H54Q73 30 50 3" />
                <path d="M14 48Q26 10 49 6Q24 38 14 48" fill="#fff7bf" opacity=".6" stroke="none" />
                <path d="M35 92h30v6H35zM37 108h26v5H37z" />
            </svg>
            <svg className={styles.landscape} viewBox="0 0 1671 941">
                <g className={styles.flock} fill="none" stroke="#213e4b" strokeWidth="4" strokeLinecap="round">
                    <path d="M0 0 Q12 -3 20 9 Q26 -5 40 -7" />
                    <path d="M51 25 Q61 22 68 33 Q73 20 85 19" />
                    <path d="M90 -10 Q97 -13 103 -5 Q108 -16 117 -16" />
                </g>
                <g className={styles.water} fill="none" stroke="#fffbe0" strokeWidth="4" strokeLinecap="round">
                    <path d="M1224 474 Q1220 490 1208 498 M1235 475 Q1230 493 1221 497" />
                    <path d="M1161 519 Q1159 529 1151 536 M1175 519 Q1171 534 1160 542" />
                    <path d="M1144 578 Q1182 579 1212 593 M1182 647 Q1130 649 1105 663" />
                </g>
                <g fill="#fffad5" className={styles.glints}>
                    {[[1121, 565], [1237, 620], [1084, 678], [1347, 204], [1169, 756], [756, 73]].map(([x, y]) => (
                        <path key={x} transform={`translate(${x} ${y})`}
                            d="M0 -19 Q2 -2 15 0 Q2 2 0 19 Q-2 2 -15 0 Q-2 -2 0 -19" />
                    ))}
                </g>
            </svg>
        </div>
    );
}

export function StorySuitcase() {
    return (
        <Link href={KIDS_ROUTES.library} className={`${styles.world} ${kidsFont.variable}`} aria-label="Entra nella biblioteca dei bambini">
            <div className={styles.intro}>
                <p className={styles.label}>Biblioteca dei bambini</p>
                <h2>La valigia delle <em>meraviglie</em></h2>
                <p>Ciao, sono Cornelio! Ho portato storie da leggere e da ascoltare. Vieni a scoprirle!</p>
                <span className={styles.enter}>
                    Entra nella biblioteca <ArrowRight aria-hidden="true" />
                </span>
            </div>
            <Scenery />
        </Link>
    );
}
