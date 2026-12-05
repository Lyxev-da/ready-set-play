import { useEffect, useRef } from 'react';

const INK = '#090711';

const PALETTES = {
    booster: {
        body: '#d94a1f',
        stripe: '#f4ecd8',
        bodyLo: '#8a2410',
        trim: '#ffd04a',
        thin: '#fff4b0',
        band: '#1a1026',
        meat: '#ff9a55',
        meatHi: '#ffd04a',
        meatLo: '#c7791f',
        bone: '#fff4b0',
    },
    golden: {
        body: '#ffd04a',
        stripe: '#a01845',
        bodyLo: '#c7791f',
        trim: '#fff4b0',
        thin: '#ffffff',
        band: '#2a0a12',
        meat: '#ff9a55',
        meatHi: '#fff4b0',
        meatLo: '#c7791f',
        bone: '#ffffff',
    },
};

const px = (ctx, x, y, c, w = 1, h = 1) => {
    ctx.fillStyle = c;
    ctx.fillRect(x | 0, y | 0, w, h);
};

const disc = (ctx, cx, cy, r, c) => {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
        for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
            const dx = x + 0.5 - cx;
            const dy = y + 0.5 - cy;
            if (dx * dx + dy * dy <= r * r)
                px(ctx, x, y, c);
        }
    }
};

const drumstick = (ctx, x, y, p) => {
    // bone
    px(ctx, x - 1, y - 9, 4, 8, INK);
    px(ctx, x, y - 8, 2, 6, p.bone);
    px(ctx, x - 2, y - 10, 6, 4, INK);
    px(ctx, x - 1, y - 9, 4, 2, p.bone);
    // meat
    disc(ctx, x, y, 5, INK);
    disc(ctx, x, y, 4, p.meat);
    disc(ctx, x - 1, y - 1, 2, p.meatHi);
    px(ctx, x + 2, y + 2, p.meatLo, 2, 2);
};

/** A 32×44 bucket of chicken pieces, drawn once and scaled crisply. */
export function PackArt({ pack }) {
    const ref = useRef(null);
    useEffect(() => {
        const canvas = ref.current;
        if (!canvas)
            return;
        const ctx = canvas.getContext('2d');
        if (!ctx)
            return;
        ctx.imageSmoothingEnabled = false;
        const w = canvas.width;
        const h = canvas.height;
        const p = PALETTES[pack?.id] ?? PALETTES.booster;
        ctx.clearRect(0, 0, w, h);

        // pieces above the rim
        drumstick(ctx, 8, 12, p);
        drumstick(ctx, 17, 9, p);
        drumstick(ctx, 25, 13, p);

        // bucket rim
        px(ctx, 3, 13, 26, 6, INK);
        px(ctx, 4, 14, 24, 4, p.trim);
        px(ctx, 5, 14, 22, 1, p.thin);

        // bucket body
        px(ctx, 4, 18, 24, 22, INK);
        px(ctx, 5, 19, 22, 20, p.body);
        for (let x = 7; x < 27; x += 6)
            px(ctx, x, 19, 3, 20, p.stripe);
        px(ctx, 5, 19, 3, 20, p.bodyLo);
        px(ctx, 26, 19, 1, 20, p.bodyLo);
        px(ctx, 4, h - 4, 24, 3, INK);
        px(ctx, 5, h - 5, 22, 2, p.trim);

        // label band
        px(ctx, 8, 24, 16, 10, INK);
        px(ctx, 9, 25, 14, 8, p.band);
        px(ctx, 9, 25, 14, 1, p.trim);
        px(ctx, 9, 32, 14, 1, p.trim);
        // little chicken mark
        px(ctx, 14, 27, 4, 4, p.trim);
        px(ctx, 15, 28, 2, 1, p.band);
        px(ctx, 13, 28, 1, 1, p.trim);
        px(ctx, 18, 29, 1, 1, p.trim);

        // foil glint
        px(ctx, 12, 37, 8, 1, p.thin);
        px(ctx, 21, 35, 1, 2, p.band);
    }, [pack]);
    return <canvas ref={ref} width={32} height={44} className="pack-art-canvas" aria-hidden="true"/>;
}
