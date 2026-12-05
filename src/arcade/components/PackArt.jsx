import { useEffect, useRef } from 'react';

const PALETTES = {
    booster: {
        edge: '#090711',
        body: '#2f6fe0',
        bodyHi: '#58a0f7',
        bodyLo: '#16307f',
        band: '#1a1026',
        trim: '#8eeae8',
        gem: '#ffd04a',
        gemHi: '#fff4b0',
    },
    golden: {
        edge: '#090711',
        body: '#c7791f',
        bodyHi: '#ffd04a',
        bodyLo: '#8a4a0c',
        band: '#2a0a12',
        trim: '#ffe066',
        gem: '#f5627f',
        gemHi: '#ffb3c0',
    },
};

/** A 28×38 pixel foil pack, drawn once and scaled with crisp pixels. */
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
        for (let x = 2; x < w - 2; x += 2) {
            ctx.fillStyle = x % 4 ? p.bodyHi : p.bodyLo;
            ctx.fillRect(x, 2, 2, 4);
        }
        ctx.fillStyle = p.edge;
        ctx.fillRect(2, 0, w - 4, 2);
        // body
        ctx.fillStyle = p.edge;
        ctx.fillRect(2, 6, w - 4, h - 8);
        ctx.fillStyle = p.body;
        ctx.fillRect(3, 7, w - 6, h - 10);
        ctx.fillStyle = p.bodyHi;
        ctx.fillRect(4, 8, 3, h - 12);
        ctx.fillStyle = p.bodyLo;
        ctx.fillRect(w - 6, 8, 3, h - 12);
        // foil facets
        for (let y = 11; y < h - 6; y += 6) {
            ctx.fillStyle = p.bodyHi;
            ctx.fillRect(8, y, w - 16, 1);
            ctx.fillStyle = p.bodyLo;
            ctx.fillRect(8, y + 3, w - 16, 1);
        }
        // label band
        ctx.fillStyle = p.band;
        ctx.fillRect(5, 13, w - 10, 12);
        ctx.fillStyle = p.trim;
        ctx.fillRect(5, 13, w - 10, 1);
        ctx.fillRect(5, 24, w - 10, 1);
        // gem
        ctx.fillStyle = p.edge;
        ctx.fillRect(11, 15, 6, 8);
        ctx.fillStyle = p.gem;
        ctx.fillRect(12, 16, 4, 6);
        ctx.fillStyle = p.gemHi;
        ctx.fillRect(13, 17, 2, 2);
        // seal
        ctx.fillStyle = p.edge;
        ctx.fillRect(w - 10, 28, 6, 6);
        ctx.fillStyle = p.trim;
        ctx.fillRect(w - 9, 29, 4, 4);
        ctx.fillStyle = p.band;
        ctx.fillRect(w - 8, 30, 2, 2);
        // tear notch
        ctx.fillStyle = p.edge;
        ctx.fillRect(w - 8, 4, 4, 1);
        ctx.fillStyle = p.trim;
        ctx.fillRect(w - 7, 5, 2, 1);
        // bottom shadow
        ctx.fillStyle = p.edge;
        ctx.fillRect(2, h - 3, w - 4, 2);
    }, [pack]);
    return <canvas ref={ref} width={28} height={38} className="pack-art-canvas" aria-hidden="true"/>;
}
