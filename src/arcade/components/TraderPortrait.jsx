import { useEffect, useRef } from 'react';

const INK = '#090711';
const SKIN = '#c9a27c';
const SKIN_HI = '#f0d0a8';
const SKIN_LO = '#8a5a3c';
const CLOAK = '#2a1f3d';
const CLOAK_HI = '#453463';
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

const rect = (ctx, x, y, w, h, c) => px(ctx, x, y, c, w, h);

function paint(ctx, frame) {
    const w = 48;
    const h = 64;
    const bob = frame % 6 < 3 ? 0 : 1;
    const blink = frame % 26 === 0 || frame % 26 === 1;
    const flip = frame % 10 < 5 ? 0 : 3;
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;

    // wall
    rect(ctx, 0, 0, w, h, '#171021');
    rect(ctx, 0, 0, w, 2, '#0d0812');
    rect(ctx, 0, h - 2, w, 2, '#0d0812');
    // shelves
    rect(ctx, 1, 22, 46, 2, '#0d0812');
    rect(ctx, 1, 38, 46, 2, '#0d0812');
    // jars
    for (const [x, y, c] of [[3, 14, '#49bcd1'], [40, 14, '#ff9ae0'], [42, 30, '#58cf7f']]) {
        rect(ctx, x, y, 5, 8, INK);
        rect(ctx, x + 1, y + 1, 3, 6, c);
        px(ctx, x + 1, y + 1, '#ffffff');
    }

    const y = bob;

    // cloak silhouette
    rect(ctx, 7, 31 + y, 34, 25, INK);
    rect(ctx, 9, 32 + y, 30, 23, CLOAK);
    rect(ctx, 6, 40 + y, 36, 12, INK);
    rect(ctx, 8, 41 + y, 32, 10, CLOAK_LO);
    rect(ctx, 10, 33 + y, 3, 12, CLOAK_HI);
    rect(ctx, 13, 33 + y, 1, 9, CLOAK_HI);
    // gold trim
    rect(ctx, 23, 32 + y, 2, 21, GOLD_LO);
    rect(ctx, 22, 40 + y, 1, 10, GOLD);
    rect(ctx, 25, 40 + y, 1, 10, GOLD);

    // hood
    rect(ctx, 13, 15 + y, 22, 17, INK);
    rect(ctx, 15, 16 + y, 18, 15, CLOAK);
    rect(ctx, 14, 18 + y, 2, 9, CLOAK_HI);

    // face
    rect(ctx, 18, 18 + y, 12, 11, INK);
    rect(ctx, 19, 19 + y, 10, 9, SKIN_LO);
    rect(ctx, 20, 20 + y, 8, 7, SKIN);
    rect(ctx, 21, 20 + y, 3, 1, SKIN_HI);

    // eyes
    if (blink) {
        rect(ctx, 21, 23 + y, 2, 1, INK);
        rect(ctx, 26, 23 + y, 2, 1, INK);
    }
    else {
        rect(ctx, 21, 22 + y, 2, 2, INK);
        rect(ctx, 26, 22 + y, 2, 2, INK);
        px(ctx, 21, 22 + y, GOLD_HI);
        px(ctx, 26, 22 + y, GOLD_HI);
    }
    rect(ctx, 23, 26 + y, 3, 1, INK);
    rect(ctx, 22, 25 + y, 1, 1, SKIN_LO);
    rect(ctx, 26, 25 + y, 1, 1, SKIN_LO);

    // hat
    rect(ctx, 4, 10 + y, 40, 5, INK);
    rect(ctx, 6, 11 + y, 36, 3, CLOAK);
    rect(ctx, 6, 11 + y, 36, 1, GOLD_LO);
    rect(ctx, 12, 2 + y, 24, 9, INK);
    rect(ctx, 14, 3 + y, 20, 7, CLOAK);
    rect(ctx, 15, 3 + y, 4, 2, CLOAK_HI);
    rect(ctx, 25, 3 + y, 4, 1, GOLD_LO);
    rect(ctx, 12, 9 + y, 24, 1, GOLD);

    // scarf
    rect(ctx, 15, 27 + y, 18, 5, INK);
    rect(ctx, 16, 28 + y, 16, 3, SCARF);
    rect(ctx, 17, 28 + y, 5, 1, SCARF_HI);
    rect(ctx, 27, 29 + y, 4, 1, SCARF_HI);
    rect(ctx, 30, 31 + y, 4, 10, INK);
    rect(ctx, 31, 32 + y, 2, 8, SCARF);
    rect(ctx, 31, 39 + y, 2, 2, SCARF);

    // hands resting on the counter
    rect(ctx, 10, 48 + y, 10, 6, INK);
    rect(ctx, 11, 49 + y, 8, 4, SKIN);
    rect(ctx, 29, 48 + y, 10, 6, INK);
    rect(ctx, 30, 49 + y, 8, 4, SKIN);

    // coin being flipped
    rect(ctx, 32, 44 + y - flip, 5, 5, INK);
    rect(ctx, 33, 45 + y - flip, 3, 3, GOLD);
    if (!flip)
        px(ctx, 33, 45 + y, GOLD_HI, 1, 1);

    // pouch
    rect(ctx, 38, 46 + y, 5, 6, INK);
    rect(ctx, 39, 47 + y, 3, 4, GOLD);
    px(ctx, 39, 47 + y, GOLD_HI);

    // lantern
    rect(ctx, 2, 4, 9, 11, INK);
    rect(ctx, 3, 5, 7, 9, '#3a2a12');
    rect(ctx, 4, 6, 5, 7, GOLD);
    rect(ctx, 5, 7, 3, 4, GOLD_HI);
    rect(ctx, 1, 3, 11, 1, GOLD_LO);

    // counter
    rect(ctx, 0, 56, 48, 8, INK);
    rect(ctx, 1, 57, 46, 6, '#4a2a12');
    rect(ctx, 1, 57, 46, 1, '#7a4a1f');
    for (let x = 4; x < 46; x += 7)
        rect(ctx, x, 60, 1, 3, '#2a1608');
    // coin stacks on the counter
    rect(ctx, 3, 53, 5, 4, INK);
    rect(ctx, 4, 54, 3, 2, GOLD);
    rect(ctx, 42, 53, 5, 4, INK);
    rect(ctx, 43, 54, 3, 2, GOLD);
}

/** Animated 48×64 pixel trader. Breathes, blinks and flips a coin. */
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
            frame = (frame + 1) % 260;
            paint(ctx, frame);
        }, 170);
        return () => window.clearInterval(id);
    }, []);
    return <canvas ref={ref} width={48} height={64} className="trader-portrait-canvas" aria-hidden="true"/>;
}
