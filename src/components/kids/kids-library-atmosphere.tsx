'use client';

import { useEffect, useState } from 'react';
import { Moon, Pause, Play, RotateCcw, Sun } from 'lucide-react';
import * as Popover from '@radix-ui/react-popover';
import { kidsFont } from '@/config/fonts';

function nightAmount(minute: number) {
    const hour = minute / 60;
    const smooth = (t: number) => t * t * (3 - 2 * t);
    if (hour <= 5 || hour >= 21) return 1;
    if (hour < 8) return 1 - smooth((hour - 5) / 3);
    if (hour <= 17) return 0;
    return smooth((hour - 17) / 4);
}

/** How far Cornelio's attic has replaced the map: only in deep night, after the map has had its dusk. */
function atticAmount(minute: number) {
    const hour = minute / 60;
    const smooth = (t: number) => t * t * (3 - 2 * t);
    if (hour <= 4.5 || hour >= 22) return 1;
    if (hour < 6) return 1 - smooth((hour - 4.5) / 1.5);
    if (hour <= 20.5) return 0;
    return smooth((hour - 20.5) / 1.5);
}

/** Continuous day/night lighting, with manual scrubbing and the original time journey. */
export function KidsLibraryAtmosphere({ onLightChange, paused }: { onLightChange: (night: number, attic: number) => void; paused: boolean }) {
    // Noon on the server and first paint; the real hour arrives after hydration.
    const [minute, setMinute] = useState(720);
    useEffect(() => {
        const now = new Date();
        setMinute(now.getHours() * 60 + now.getMinutes());
    }, []);
    const [playing, setPlaying] = useState(false);
    const [reducedMotion, setReducedMotion] = useState(false);
    useEffect(() => {
        const query = window.matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => setReducedMotion(query.matches);
        update();
        query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
    }, []);
    useEffect(() => { onLightChange(nightAmount(minute), atticAmount(minute)); }, [minute, onLightChange]);
    useEffect(() => {
        if (!playing || paused || reducedMotion) return;
        const timer = window.setInterval(() => setMinute(value => (value + 6) % 1440), 100);
        return () => window.clearInterval(timer);
    }, [playing, paused, reducedMotion]);
    const time = `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
    return (
        <Popover.Root>
            <Popover.Trigger className="atlas-light-toggle" aria-label="Mostra o nascondi i controlli del giorno e della notte" title="Giorno e notte">
                {nightAmount(minute) > .5 ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
            </Popover.Trigger>
            <Popover.Portal>
                <Popover.Content className={`${kidsFont.variable} atlas-time-popover`} side="top" sideOffset={10} collisionPadding={12} aria-label="Viaggio tra giorno e notte">
        <section className="atlas-time" aria-label="Viaggio tra giorno e notte">
            <label htmlFor="atlas-hour">Un po’ di magia… <output htmlFor="atlas-hour">{time}</output></label>
            <div className="atlas-time-slider"><Sun aria-hidden="true" /><input id="atlas-hour" type="range" min="0" max="1439" step="1" value={minute} aria-valuetext={time} onChange={event => { setPlaying(false); setMinute(Number(event.target.value)); }} /><Moon aria-hidden="true" /></div>
            <button type="button" disabled={paused || reducedMotion} onClick={() => setPlaying(value => !value)} aria-pressed={playing && !paused && !reducedMotion} aria-label={playing ? 'Ferma il viaggio tra giorno e notte' : 'Anima il giorno e la notte'}>{playing && !paused && !reducedMotion ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}</button>
            <button type="button" onClick={() => { const now = new Date(); setPlaying(false); setMinute(now.getHours() * 60 + now.getMinutes()); }} aria-label="Ripristina l’ora attuale"><RotateCcw aria-hidden="true" /></button>
        </section>
                    <p>Sposta il tempo, accendi la meraviglia.</p>
                    <Popover.Arrow className="atlas-time-arrow" />
                </Popover.Content>
            </Popover.Portal>
        </Popover.Root>
    );
}
