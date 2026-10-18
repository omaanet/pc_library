'use client';

import { useEffect, useState } from 'react';
import { Moon, Pause, Play, RotateCcw, Sun } from 'lucide-react';

function localHour() {
    const now = new Date();
    return now.getHours() + now.getMinutes() / 60;
}

function minuteOfDay(hour: number) {
    return Math.floor(hour * 60 + 0.000001) % 1440;
}

// The two illustrations share their framing; only their opacity changes.
function nightOpacity(hour: number) {
    const smooth = (t: number) => t * t * (3 - 2 * t);
    if (hour <= 5 || hour >= 21) return 1;
    if (hour < 8) return 1 - smooth((hour - 5) / 3);
    if (hour <= 17) return 0;
    return smooth((hour - 17) / 4);
}

export function KidsLibraryAtmosphere() {
    const [clock, setClock] = useState<{
        hour: number;
        currentHour: number;
        playing: boolean;
    } | null>(null);
    const hour = clock?.hour ?? 0;
    const playing = clock?.playing ?? false;
    const state = playing ? 'ANIMATING'
        : clock && minuteOfDay(hour) !== minuteOfDay(clock.currentHour) ? 'MODIFIED_TIME'
            : 'REAL_TIME';
    const minute = minuteOfDay(hour);
    const time = clock
        ? `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`
        : '--:--';

    useEffect(() => {
        // Initialize in the browser so SSR never supplies a different local time.
        const currentHour = localHour();
        setClock({ hour: currentHour, currentHour, playing: false });
        const timer = window.setInterval(() => {
            const currentHour = localHour();
            setClock(value => {
                if (!value || (!value.playing && value.currentHour === currentHour)) return value;
                return {
                    ...value,
                    currentHour,
                    hour: value.playing ? (value.hour + 0.1) % 24 : value.hour,
                };
            });
        }, 100);
        return () => window.clearInterval(timer);
    }, []);

    function handleTimeControl() {
        const currentHour = localHour();
        setClock(value => {
            if (!value) return value;
            if (value.playing) return { ...value, currentHour, playing: false };
            if (minuteOfDay(value.hour) !== minuteOfDay(currentHour)) {
                return { hour: currentHour, currentHour, playing: false };
            }
            return { ...value, currentHour, playing: true };
        });
    }

    return (
        <>
            <div className="kids-attic-scene" aria-hidden="true">
                <div className="kids-attic-day" />
                <div className="kids-attic-night" style={{ opacity: nightOpacity(hour) }} />
                <div className="kids-attic-vignette" />
                <div className="kids-attic-dust">
                    {Array.from({ length: 12 }, (_, i) => (
                        <span key={i} style={{ left: `${8 + (i * 17) % 85}%`, top: `${15 + (i * 13) % 75}%`, animationDelay: `${i * -1.7}s` }} />
                    ))}
                </div>
            </div>
            <section className="kids-hour" aria-label="Illuminazione della biblioteca">
                <div className="kids-hour-heading">
                    <label htmlFor="kids-hour">Un po’ di magia…</label>
                    <output htmlFor="kids-hour">{time}</output>
                    <button type="button" onClick={handleTimeControl} disabled={!clock} aria-pressed={playing} aria-label={state === 'ANIMATING' ? 'Ferma il viaggio tra giorno e notte' : state === 'MODIFIED_TIME' ? 'Ripristina l’ora attuale' : 'Anima il giorno e la notte'}>
                        {state === 'ANIMATING' ? <Pause aria-hidden="true" /> : state === 'MODIFIED_TIME' ? <RotateCcw aria-hidden="true" /> : <Play aria-hidden="true" />}
                    </button>
                </div>
                <div className="kids-hour-slider">
                    <Sun aria-hidden="true" />
                    <input id="kids-hour" type="range" min="0" max={23 + 59 / 60} step={1 / 60} value={hour} disabled={!clock} aria-valuetext={time} onChange={event => {
                        const hour = Number(event.target.value);
                        const currentHour = localHour();
                        setClock({ hour, currentHour, playing: false });
                    }} />
                    <Moon aria-hidden="true" />
                </div>
                <p>Sposta il tempo, accendi la meraviglia</p>
            </section>
        </>
    );
}
