'use client';

import { useEffect, useRef } from 'react';
import styles from './story-suitcase.module.css';

// Coordinates are in the painting's native space, including on the cropped mobile view.
const WIDTH = 1671;
const HEIGHT = 941;
const SKY = 'M1028 0 H1671 V589 L1623 611 L1594 606 L1563 622 L1522 546 L1551 376 L1576 272 Q1585 211 1503 209 L1334 191 Q1326 163 1293 167 L1269 169 Q1249 157 1222 183 L1120 193 L1030 212 L1043 174 L1028 158 L1048 104 L1020 87 Z';

function surface(width: number, height: number) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas.getContext('2d')!;
}

// Make a continuous ribbon from the actual cloud bank. Its two ends overlap
// in clear sky, so individual clouds travel across the frame without reversing.
function prepareSky(image: HTMLImageElement) {
    const sky = surface(660, 630);
    const mask = surface(660, 630);
    mask.translate(-1011, 0);
    mask.fill(new Path2D(SKY));
    mask.globalCompositeOperation = 'destination-in';
    const fade = mask.createLinearGradient(1028, 0, 1115, 0);
    fade.addColorStop(0, 'transparent');
    fade.addColorStop(1, 'black');
    mask.fillStyle = fade;
    mask.fillRect(1011, 0, 660, 630);

    const strip = surface(631, 166);
    strip.drawImage(image, 1040, 0, 631, 166, 0, 0, 631, 166);
    const seam = strip.createLinearGradient(495, 0, 631, 0);
    seam.addColorStop(0, 'black');
    seam.addColorStop(1, 'transparent');
    strip.globalCompositeOperation = 'destination-in';
    strip.fillStyle = seam;
    strip.fillRect(0, 0, 631, 166);
    const horizon = strip.createLinearGradient(0, 145, 0, 166);
    horizon.addColorStop(0, 'black');
    horizon.addColorStop(1, 'transparent');
    strip.fillStyle = horizon;
    strip.fillRect(0, 0, 631, 166);

    // Sample clear sky for the paper grain. Keep the high clouds separate
    // from the smaller, slower ones in the gap beside the case.
    const clear = surface(184, 166);
    for (const sx of [1, -1]) {
        for (const sy of [1, -1]) {
            clear.setTransform(sx, 0, 0, sy, 92, 83);
            clear.drawImage(image, 1070, 0, 92, 83, 0, 0, 92, 83);
        }
    }
    const blue = surface(660, 630);
    blue.fillStyle = blue.createPattern(clear.canvas, 'repeat')!;
    blue.fillRect(0, 0, 660, 630);
    const haze = blue.createLinearGradient(0, 150, 0, 605);
    haze.addColorStop(0, 'rgba(255,253,234,.05)');
    haze.addColorStop(1, 'rgba(255,253,234,.85)');
    blue.fillStyle = haze;
    blue.fillRect(0, 0, 660, 630);

    // The small isolated cloud at the right has a warm edge against cyan.
    const puff = surface(124, 45);
    puff.drawImage(image, 1545, 452, 124, 45, 0, 0, 124, 45);
    const pixels = puff.getImageData(0, 0, 124, 45);
    const { data } = pixels;
    for (let i = 0; i < data.length; i += 4) {
        data[i + 3] = (data[i] - data[i + 2] + 30) * 5;
    }
    puff.putImageData(pixels, 0, 0);

    return (ctx: CanvasRenderingContext2D, time: number) => {
        sky.globalCompositeOperation = 'source-over';
        sky.drawImage(blue.canvas, 0, 0);
        for (let x = (time * 34) % 495 + 495; x > -631; x -= 495) {
            sky.drawImage(strip.canvas, x, 0, 631, 182);
        }
        for (const [y, scale, speed] of [[198, 1.65, 26], [302, .86, 20], [380, 1.8, 24], [485, 1, 16], [537, 1.5, 18]]) {
            const x = 270 + ((time * speed + y * 9) % 390);
            sky.drawImage(puff.canvas, x, y, 124 * scale, 45 * scale);
        }
        sky.globalCompositeOperation = 'destination-in';
        sky.drawImage(mask.canvas, 0, 0);
        ctx.drawImage(sky.canvas, 1011, 0);

        // A separate band crosses the little sky above the hills inside the lid.
        const progress = (time / 11 + .28) % 1;
        ctx.globalAlpha = .78 * Math.sin(progress * Math.PI);
        ctx.drawImage(puff.canvas, 1110 + progress * 175, 270, 99, 36);
        ctx.globalAlpha = 1;
    };
}

// Root, crown width and height, maximum tip travel. Work from the distant
// groves to the near stems, so grass and flowers pass in front of the trees.
type Plant = [x: number, root: number, width: number, height: number, travel: number];
const vegetation: Plant[] = [
    // Hills beyond the suitcase.
    [17, 813, 161, 168, 12], [70, 816, 119, 88, 8], [152, 816, 107, 40, 4],
    [317, 804, 30, 66, 5], [343, 804, 40, 64, 5], [391, 809, 93, 43, 4],
    [491, 807, 69, 37, 3], [1647, 725, 59, 60, 5],
    // Woodland around the castle and both banks of the river.
    [970, 455, 56, 49, 4], [1001, 442, 52, 56, 5], [1030, 464, 49, 63, 5],
    [1073, 464, 47, 47, 4], [1171, 422, 30, 45, 3], [1186, 475, 51, 45, 4],
    [1314, 444, 80, 66, 5], [1326, 400, 38, 60, 5], [1348, 429, 39, 81, 6],
    [1375, 487, 73, 52, 5], [1424, 470, 41, 68, 6], [1456, 470, 52, 86, 7],
    [1478, 483, 48, 71, 5], [1009, 517, 52, 52, 4], [1049, 548, 59, 71, 5],
    [1070, 600, 68, 51, 5], [1255, 556, 69, 58, 5], [1218, 578, 49, 34, 3],
    [1331, 590, 59, 99, 7], [1361, 597, 44, 80, 7], [1400, 578, 74, 65, 5],
    [1442, 546, 77, 65, 6], [1464, 628, 94, 103, 9], [912, 628, 183, 155, 11],
    [871, 584, 88, 68, 5], [954, 567, 94, 82, 6],
    // Flowers and wild grasses inside the case.
    [859, 654, 70, 66, 6], [838, 718, 67, 80, 8], [890, 718, 89, 62, 7],
    [964, 717, 77, 87, 8], [1078, 685, 92, 75, 5], [1301, 719, 64, 53, 6],
    [1354, 671, 76, 57, 6], [1374, 719, 93, 49, 6], [1448, 717, 82, 60, 7],
    [1502, 714, 77, 101, 9],
    // Full foreground, including the small strips of meadow behind the stones.
    [1635, 857, 68, 113, 10], [46, 941, 100, 54, 7], [151, 939, 93, 133, 12],
    [187, 941, 101, 110, 13], [272, 939, 109, 91, 11], [344, 941, 102, 61, 8],
    [421, 941, 99, 81, 8], [500, 941, 87, 119, 12], [555, 941, 92, 107, 12],
    [607, 941, 77, 84, 9], [742, 941, 114, 39, 5], [867, 941, 151, 39, 5],
    [1009, 941, 182, 46, 6], [1160, 941, 162, 46, 5], [1315, 941, 168, 46, 6],
    [1488, 941, 206, 47, 6], [1632, 941, 117, 85, 10],
];

// Broken sunlight on the open meadows, clipped away from the sky, the frame
// and the river. Keep the shadow fronts travelling with the cloud bank.
function prepareMeadows() {
    const hills = new Path2D([
        'M0 738 L99 717 L257 739 Q397 722 516 754 L539 821 L579 848 L516 896 L141 884 L0 861Z',
        'M841 542 Q962 428 1116 409 L1206 458 L1163 502 L1104 520 L1091 590 L1184 645 L1018 681 L821 671Z',
        'M1253 476 Q1376 416 1493 482 L1510 596 L1540 669 L1313 686 L1289 622 L1180 566Z',
    ].join(' '));
    const shade = surface(510, 1);
    const light = shade.createLinearGradient(0, 0, 510, 0);
    light.addColorStop(0, 'transparent');
    light.addColorStop(.28, 'rgba(255,235,141,.13)');
    light.addColorStop(.62, 'rgba(30,53,64,.18)');
    light.addColorStop(1, 'transparent');
    shade.fillStyle = light;
    shade.fillRect(0, 0, 510, 1);

    return (ctx: CanvasRenderingContext2D, time: number) => {
        ctx.save();
        ctx.clip(hills);
        ctx.transform(1, 0, -.55, 1, 0, 0);
        for (let x = (time * 34) % 510 - 510; x < WIDTH + HEIGHT * .55; x += 510) {
            ctx.drawImage(shade.canvas, x, 400, 510, 500);
        }
        ctx.restore();
    };
}

function preparePlant(image: HTMLImageElement, [x, root, width, height, travel]: Plant) {
    const pad = 12;
    const sprite = surface(width + 2 * pad, height + 2 * pad);
    const pivot = width / 2 + pad;
    // Feather the perimeter once. Only the crown moves freely, the foot stays planted.
    const edge = sprite.createRadialGradient(0, 0, .56, 0, 0, 1);
    edge.addColorStop(0, 'black');
    edge.addColorStop(1, 'transparent');
    sprite.save();
    sprite.translate(pivot, pad + height / 2);
    sprite.scale(pivot, height / 2 + pad);
    sprite.fillStyle = edge;
    sprite.fillRect(-1, -1, 2, 2);
    sprite.restore();
    sprite.globalCompositeOperation = 'source-in';
    sprite.drawImage(image, pivot - x, height + pad - root);

    const depth = root / HEIGHT;
    const phase = x * .009 + root * .005;
    const flex = travel / height;
    return (ctx: CanvasRenderingContext2D, time: number) => {
        // A broad travelling gust, with shorter ripples delayed by branch length.
        const wave = time * 1.65 - phase - height * .004;
        const bend = flex * (.72 * Math.sin(wave) + .29 * Math.sin(2.4 * wave + depth)
            + .12 * Math.sin(time * 5 - x * .06));
        const lean = flex * .72 * Math.cos(wave * 1.6);
        ctx.save();
        ctx.translate(x, root);
        ctx.rotate(bend);
        ctx.scale(1, Math.cos(lean));
        ctx.drawImage(sprite.canvas, -pivot, -height - pad);
        ctx.restore();
    };
}

export function LivingLandscape() {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        const image = new Image();
        let layers: ReturnType<typeof preparePlant>[] | undefined;
        let visible = false;
        let frame = 0;
        let last = 0;
        let time = 0;

        function draw(now: number) {
            frame = requestAnimationFrame(draw);
            if (!ctx || !layers || now - last < 1000 / 30 - 1) return;
            time += Math.min(now - last, 80) / 1000;
            last = now;
            ctx.clearRect(0, 0, WIDTH, HEIGHT);
            for (const layer of layers) layer(ctx, time);
        }

        function update() {
            cancelAnimationFrame(frame);
            if (!visible || reduced.matches || document.hidden || !image.naturalWidth) return;
            layers ??= [prepareSky(image), ...vegetation.map(plant => preparePlant(image, plant)), prepareMeadows()];
            frame = requestAnimationFrame(draw);
        }

        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            update();
        });
        observer.observe(canvas);
        reduced.addEventListener('change', update);
        document.addEventListener('visibilitychange', update);
        image.onload = update;
        image.src = '/bambini/valigia.webp';
        return () => {
            image.onload = null;
            cancelAnimationFrame(frame);
            observer.disconnect();
            reduced.removeEventListener('change', update);
            document.removeEventListener('visibilitychange', update);
        };
    }, []);

    return <canvas ref={ref} className={styles.landscape} width={WIDTH} height={HEIGHT} />;
}
