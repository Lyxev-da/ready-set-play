import { useEffect, useRef } from 'react';

const INK = '#090711';

const PALETTES = {
    booster: {
        body: '#2f6fe0',
        bodyHi: '#58a0f7',
        bodyLo: '#16307f',
        band: '#1a1026',
        trim: '#8eeae8',
        gem: '#ffd04a',
        gemHi: '#fff4b0',
    },
    golden: {
        body: '#c7791f',
        bodyHi: '#ffd04a',
        bodyLo: '#8a4a0c',
        band: '#2a0a12',
        trim: '#ffe066',
        gem: '#f5627f',
        gemHi: '#ffb3c0',
    },
};

/** A 32×44 pixel foil pack, drawn once and scaled with crisp pixels. */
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

        // crimped top
        ctx.fillStyle = INK;
        ctx.fillRect(2, 0, w - 4, 10);
        for (let x = 3; x < w - 3; x += 3) {
            ctx.fillStyle = x % 6 ? p.bodyHi : p.bodyLo;
            ctx.fillRect(x, 1, 2, 6);
        }

        // body outline
        ctx.fillStyle = INK;
        ctx.fillRect(2, 8, w - 4, h - 10);
        ctx.fillStyle = p.body;
        ctx.fillRect(3, 9, w - 6, h - 12);
        ctx.fillStyle = p.bodyHi;
        ctx.fillRect(4, 10, 3, h - 14);
        ctx.fillStyle = p.bodyLo;
        ctx.fillRect(w - 6, 10, 3, h - 14);

        // single foil glint
        ctx.fillStyle = p.bodyHi;
        for (let y = 14; y < h - 8; y += 9)
            ctx.fillRect(9, y, w - 18, 1);

        // label band
        ctx.fillStyle = INK;
        ctx.fillRect(5, 15, w - 10, 14);
        ctx.fillStyle = p.band;
        ctx.fillRect(6, 16, w - 12, 12);
        ctx.fillStyle = p.trim;
        ctx.fillRect(6, 16, w - 12, 1);
        ctx.fillRect(6, 27, w - 12, 1);

        // gem
        ctx.fillStyle = INK;
        ctx.fillRect(12, 18, 8, 9);
        ctx.fillStyle = p.gem;
        ctx.fillRect(13, 19, 6, 7);
        ctx.fillStyle = p.gemHi;
        ctx.fillRect(15, 20, 2, 3);
        ctx.fillStyle = p.bodyLo;
        ctx.fillRect(13, 23, 2, 3);

        // seal
        ctx.fillStyle = INK;
        ctx.fillRect(w - 11, 33, 7, 7);
        ctx.fillStyle = p.trim;
        ctx.fillRect(w - 10, 34, 5, 5);
        ctx.fillStyle = p.band;
        ctx.fillRect(w - 9, 35, 3, 3);

        // tear notch + bottom shadow
        ctx.fillStyle = INK;
        ctx.fillRect(w - 9, 5, 5, 2);
        ctx.fillStyle = p.trim;
        ctx.fillRect(w - 8, 5, 2, 1);
        ctx.fillStyle = INK;
        ctx.fillRect(2, h - 3, w - 4, 3);
    }, [pack]);
    return <canvas ref={ref} width={32} height={44} className="pack-art-canvas" aria-hidden="true"/>;
}
