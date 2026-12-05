import { useEffect, useRef } from 'react';

const INK = '#090711';
const SKIN = '#c9a27c';
const SKIN_HI = '#f0d0a8';
const SKIN_LO = '#8a5a3c';
const CLOAK = '#241a33';
const CLOAK_HI = '#3c2d55';
const CLOAK_LO = '#140d1f';
const GOLD = '#ffd04a';
const GOLD_HI = '#fff4b0';
const GOLD_LO = '#8a4a0c';
const SCARF = '#a01845';
const SCARF_HI = '#f5627f';

const px = (ctx, x, y, c, w = 1, h = 1) => {
    ctx.fillStyle = c;
    ctx.fillRect(x | 0, y | 0, w, h);
};

function paint(ctx, frame) {
    const w = 40;
    const h = 48;
    const bob = frame % 6 < 3 ? 0 : 1;
    const blink = frame % 24 === 0 || frame % 24 === 1;
    const coinFlip = frame % 8 < 4 ? 0 : 1;
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;

    // back wall dither
    ctx.fillStyle = '#171021';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1f1530';
    for (let y = 1; y < h; y += 2)
        for (let x = (y >> 1) % 2 ? 0 : 1; x < w; x += 2)
            ctx.fillRect(x, y, 1, 1);

    // lantern
    px(ctx, 3, 3, INK, 6, 8);
    px(ctx, 4, 4, '#3a2a12', 4, 6);
    px(ctx, 5, 5, GOLD, 2, 4);
    px(ctx, 5, 4, GOLD_HI, 1, 1);
    px(ctx, 2, 2, GOLD_LO, 8, 1);

    const y = bob;

    // cloak/body
    px(ctx, 6, 23 + y, CLOAK_LO, 28, 20);
    px(ctx, 8, 24 + y, CLOAK, 24, 18);
    px(ctx, 5, 30 + y, CLOAK_LO, 30, 10);
    px(ctx, 7, 26 + y, CLOAK_HI, 2, 10);
    px(ctx, 9, 26 + y, CLOAK_HI, 1, 8);
    // gold trim
    px(ctx, 19, 24 + y, GOLD, 2, 16);
    px(ctx, 18, 30 + y, GOLD_LO, 1, 8);
    px(ctx, 21, 30 + y, GOLD_LO, 1, 8);

    // hood
    px(ctx, 10, 8 + y, CLOAK_LO, 20, 16);
    px(ctx, 12, 9 + y, CLOAK, 16, 14);
    px(ctx, 11, 10 + y, CLOAK_HI, 2, 10);
    px(ctx, 27, 10 + y, CLOAK_LO, 2, 10);

    // wide brim hat
    px(ctx, 4, 6 + y, INK, 32, 2);
    px(ctx, 6, 5 + y, GOLD_LO, 28, 1);
    px(ctx, 10, 1 + y, INK, 20, 5);
    px(ctx, 12, 2 + y, CLOAK, 16, 4);
    px(ctx, 13, 2 + y, CLOAK_HI, 4, 1);
    px(ctx, 22, 2 + y, GOLD_LO, 3, 1);
    px(ctx, 10, 6 + y, GOLD, 20, 1);

    // face shadow
    px(ctx, 14, 11 + y, '#1a1026', 12, 8);
    px(ctx, 15, 12 + y, SKIN_LO, 10, 6);
    px(ctx, 16, 12 + y, SKIN, 8, 5);
    px(ctx, 17, 13 + y, SKIN_HI, 3, 1);

    // eyes
    if (blink) {
        px(ctx, 17, 15 + y, INK, 2, 1);
        px(ctx, 21, 15 + y, INK, 2, 1);
    }
    else {
        px(ctx, 17, 14 + y, INK, 2, 2);
        px(ctx, 21, 14 + y, INK, 2, 2);
        px(ctx, 17, 14 + y, GOLD_HI, 1, 1);
        px(ctx, 21, 14 + y, GOLD_HI, 1, 1);
    }
    // grin / moustache shadow
    px(ctx, 18, 18 + y, INK, 4, 1);
    px(ctx, 17, 17 + y, '#3a2418', 1, 1);
    px(ctx, 22, 17 + y, '#3a2418', 1, 1);

    // scarf
    px(ctx, 11, 20 + y, SCARF, 18, 4);
    px(ctx, 12, 20 + y, SCARF_HI, 6, 1);
    px(ctx, 22, 21 + y, SCARF_HI, 5, 1);
    px(ctx, 26, 24 + y, SCARF, 4, 8);
    px(ctx, 27, 31 + y, SCARF, 2, 2);

    // hands on the counter
    px(ctx, 10, 34 + y, INK, 7, 5);
    px(ctx, 11, 35 + y, SKIN, 5, 3);
    px(ctx, 23, 34 + y, INK, 7, 5);
    px(ctx, 24, 35 + y, SKIN, 5, 3);

    // coin being flipped
    px(ctx, 26, 31 + y - coinFlip * 2, INK, 4, 4);
    px(ctx, 27, 32 + y - coinFlip * 2, GOLD, 2, 2);
    if (!coinFlip)
        px(ctx, 27, 32 + y, GOLD_HI, 1, 1);

    // pouch
    px(ctx, 31, 33 + y, GOLD_LO, 4, 5);
    px(ctx, 32, 34 + y, GOLD, 2, 3);

    // counter
    px(ctx, 0, 42, INK, 40, 6);
    px(ctx, 1, 43, '#4a2a12', 38, 4);
    px(ctx, 1, 43, '#7a4a1f', 38, 1);
    for (let x = 2; x < 38; x += 6)
        px(ctx, x, 45, '#2a1608', 1, 2);
    // little coin stacks on the counter
    px(ctx, 3, 40, GOLD_LO, 4, 3);
    px(ctx, 4, 39, GOLD, 2, 1);
    px(ctx, 33, 40, GOLD_LO, 4, 3);
    px(ctx, 34, 39, GOLD, 2, 1);
}

/** Animated 40×48 pixel trader. Blinks, breathes and flips a coin. */
export function TraderPortrait() {
    const ref = useRef(null);
    useEffect(() => {
        const canvas = ref.current;
        if (!canvas)
            return;
        const ctx = canvas.getContext('2d');
        if (!ctx)
            return;
        ctx.imageSmoothingEnabled = false;
        let frame = 0;
        paint(ctx, frame);
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
            return;
        const id = window.setInterval(() => {
            frame = (frame + 1) % 240;
            paint(ctx, frame);
        }, 170);
        return () => window.clearInterval(id);
    }, []);
    return <canvas ref={ref} width={40} height={48} className="trader-portrait-canvas" aria-hidden="true"/>;
}
