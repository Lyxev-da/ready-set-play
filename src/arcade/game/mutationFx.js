/**
 * Pixel mutation effects.
 *
 * Everything is drawn on tiny canvases at tile resolution (16×20) with hard
 * integer pixels and a shared, deliberately choppy ticker. There are no
 * gradients, blurs or blend modes: each mutation is a small animated pixel
 * sprite in its own three-colour palette.
 */

const FRAME_MS = 90;
const TILE_W = 16;
const TILE_H = 20;
const REDUCED = typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const entries = new Set();
let raf = 0;
let last = 0;

/* ---------- tiny helpers ---------- */

const hash = (a, b, c = 0) => {
    let h = Math.imul((a | 0) + 0x9e37, 374761393)
        ^ Math.imul((b | 0) + 0x85eb, 668265263)
        ^ Math.imul((c | 0) + 0xc2b2, 2246822519);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
};
const rand = (a, b, c = 0) => (hash(a, b, c) % 1024) / 1024;
const strHash = (s) => {
    let h = 0;
    for (let i = 0; i < s.length; i++)
        h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
    return h >>> 0;
};
const px = (ctx, x, y, color, w = 1, h = 1) => {
    ctx.fillStyle = color;
    ctx.fillRect(x | 0, y | 0, w, h);
};

/* ---------- ticker ---------- */

function ensureLoop() {
    if (raf || REDUCED || typeof requestAnimationFrame === 'undefined')
        return;
    last = 0;
    raf = requestAnimationFrame(loop);
}

function loop(now) {
    if (!entries.size) {
        raf = 0;
        return;
    }
    raf = requestAnimationFrame(loop);
    if (now - last < FRAME_MS)
        return;
    last = now;
    const step = Math.floor(now / FRAME_MS);
    for (const entry of entries) {
        const { canvas, ctx } = entry;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        entry.draw(ctx, canvas.width, canvas.height, step);
    }
}

function mount(canvas, draw) {
    if (!canvas)
        return () => { };
    const ctx = canvas.getContext('2d');
    if (!ctx)
        return () => { };
    ctx.imageSmoothingEnabled = false;
    if (REDUCED) {
        draw(ctx, canvas.width, canvas.height, 0);
        return () => { };
    }
    const entry = { canvas, ctx, draw };
    entries.add(entry);
    ensureLoop();
    return () => {
        entries.delete(entry);
        if (!entries.size && raf) {
            cancelAnimationFrame(raf);
            raf = 0;
        }
    };
}

export function mountTileFx(canvas, mutation, seed = 0) {
    if (!mutation)
        return () => { };
    const base = strHash(mutation.skin) + seed * 17;
    return mount(canvas, (ctx, w, h, step) => drawTile(ctx, w, h, step, mutation, base));
}

export function mountAuraFx(canvas, mutation) {
    if (!mutation)
        return () => { };
    const base = strHash(mutation.skin) + 731;
    return mount(canvas, (ctx, w, h, step) => drawAura(ctx, w, h, step, mutation, base));
}

/* ---------- shared frame ---------- */

function paletteOf(mutation) {
    const pal = mutation.palette;
    return pal && pal.length ? pal : [mutation.accent, mutation.accent2, '#ffffff'];
}

/* ---------- tiny motif sprites ---------- */

const MOTIFS = {
    wind: ['1..1', '.1..', '..1.', '1..1'],
    sun: ['.2.', '232', '.2.'],
    golden: ['..2..', '.232.', '23332', '.232.', '..2..'],
    rain: ['.2.', '121', '.1.'],
    downpour: ['1.1', '.2.', '1.1'],
    monsoon: ['2.2.2', '.2.2.', '2.2.2'],
    snow: ['..3..', '1.3.1', '.333.', '1.3.1', '..3..'],
    frost: ['..3..', '.232.', '23332', '.232.', '..3..'],
    blizzard: ['3..3.', '.3..3', '..3..', '3..3.', '.3..3'],
    mist: ['111..', '.222.', '..111'],
    ghost: ['.333.', '3...3', '3.3.3', '3...3', '.333.'],
    whiteout: ['33333', '3...3', '3.3.3', '3...3', '33333'],
    noise: ['3.3.3', '.3.3.', '3.3.3', '.3.3.', '3.3.3'],
    bolt: ['..33', '.33.', '.33.', '..33', '..3.', '.3..'],
    storm: ['33333', '.333.', '..3..', '..3..', '.3.3.'],
    spiral: ['333..', '...3.', '..33.', '.3...', '333..'],
    heat: ['3.3.3', '.3.3.', '3.3.3'],
    sand: ['3..3', '.3..', '..3.', '3..3'],
    star: ['..3..', '..3..', '33333', '..3..', '..3..'],
    aurora: ['3...3', '.3.3.', '..3..', '.3.3.', '3...3'],
    void: ['11111', '1...1', '1.3.1', '1...1', '11111'],
    comet: ['...33', '..33.', '.33..', '33...', '3....'],
    burst: ['3.3.3', '.333.', '33333', '.333.', '3.3.3'],
    meteor: ['..33.', '.33..', '33..3', '...33', '..3..'],
};

function drawMotif(ctx, map, x0, y0, c) {
    for (let y = 0; y < map.length; y++) {
        for (let x = 0; x < map[y].length; x++) {
            const ch = map[y][x];
            if (ch === '.')
                continue;
            px(ctx, x0 + x, y0 + y, c(ch === '1' ? 0 : ch === '2' ? 1 : 2));
        }
    }
}

function drawFrame(ctx, w, h, pal, step, seed) {
    const c0 = pal[0];
    const c1 = pal[1] || c0;
    const c2 = pal[2] || c1;
    for (let x = 2; x < w - 2; x += 2) {
        px(ctx, x, 0, (x + step) % 4 < 2 ? c0 : c1);
        px(ctx, x, h - 1, (x - step) % 4 < 2 ? c1 : c0);
    }
    for (let y = 2; y < h - 2; y += 2) {
        px(ctx, 0, y, (y + step) % 4 < 2 ? c0 : c1);
        px(ctx, w - 1, y, (y - step) % 4 < 2 ? c1 : c0);
    }
    px(ctx, 0, 0, c2, 2, 2);
    px(ctx, w - 2, 0, c2, 2, 2);
    px(ctx, 0, h - 2, c2, 2, 2);
    px(ctx, w - 2, h - 2, c2, 2, 2);
    const glint = (step * 2 + seed) % w;
    px(ctx, glint, 0, c2, 2, 1);
    px(ctx, (w - 2 - glint + w) % w, h - 1, c2, 2, 1);
}

/* ---------- tile effects ---------- */

function drawTile(ctx, w, h, step, mutation, seed) {
    if (!w || !h)
        return;
    const pal = paletteOf(mutation);
    const c = (i) => pal[((i % pal.length) + pal.length) % pal.length];
    const boost = mutation.luck >= 7 ? 7 : mutation.luck >= 4 ? 4 : mutation.luck >= 2.5 ? 2 : 0;
    drawFrame(ctx, w, h, pal, step, seed);

    const motif = MOTIFS[mutation.fx] ?? MOTIFS.star;
    const size = motif[0].length;
    const bob = (step + seed) % 8 < 4 ? 0 : 1;
    drawMotif(ctx, motif, 1, 1 + bob, c);
    if (size <= 5)
        drawMotif(ctx, motif, w - 1 - size, h - 1 - size - bob, c);

    switch (mutation.fx) {
        case 'wind': {
            for (let i = 0; i < 6 + boost; i++) {
                const row = 3 + (hash(seed, i, 0) % (h - 6));
                const len = 2 + (hash(seed, i, 1) % 5);
                const x = ((step * 2 + hash(seed, i, 2)) % (w + 10)) - 5;
                px(ctx, x, row, c(i), len, 1);
                if (i % 3 === 0)
                    px(ctx, x + 2, row + 1, c(i + 1), 2, 1);
            }
            break;
        }
        case 'golden': {
            const cx = w - 4;
            const cy = h - 4;
            px(ctx, cx - 2, cy - 2, c(1), 5, 2);
            px(ctx, cx - 1, cy - 1, c(2), 3, 3);
            for (let x = 2; x < w - 2; x += 2)
                px(ctx, x, h - 2, c(x % 4 === 0 ? 2 : 0), 2, 1);
            for (let i = 0; i < 5; i++)
                px(ctx, 2 + (hash(seed, i, step) % (w - 4)), 2 + (hash(seed, i, step + 1) % (h - 6)), c(2));
            break;
        }
        case 'sun': {
            const cx = w - 4;
            const cy = 4;
            px(ctx, cx - 1, cy - 1, c(1), 3, 3);
            px(ctx, cx, cy, c(2), 1, 1);
            for (const [dx, dy] of [[0, -3], [0, 3], [-3, 0], [3, 0], [-2, -2], [2, -2], [-2, 2], [2, 2]])
                px(ctx, cx + dx, cy + dy, c(0), 1, 1);
            if ((step + seed) % 6 < 3) {
                px(ctx, cx, cy - 4, c(2), 1, 1);
                px(ctx, cx + 4, cy, c(2), 1, 1);
            }
            break;
        }
        case 'mist': {
            for (let i = 0; i < 6; i++) {
                const y = 3 + i * 3 + ((step + seed + i * 2) % 3) - 1;
                const x = ((step + i * 5 + seed) % w) - 2;
                px(ctx, x, y, c(i), 3 + (i % 3), 1);
                px(ctx, x + 5, y + 1, c(i + 1), 2, 1);
            }
            break;
        }
        case 'ghost': {
            const bob = Math.round(Math.sin((step + seed) * 0.35));
            px(ctx, 5, 7 + bob, c(2), 2, 2);
            px(ctx, 9, 7 + bob, c(2), 2, 2);
            px(ctx, 7, 11 + bob, c(1), 2, 1);
            for (let i = 0; i < 7; i++) {
                const x = 2 + (hash(seed, i, step) % (w - 4));
                const y = 12 + (hash(seed, i, step + 1) % Math.max(1, h - 14));
                px(ctx, x, y, c(i), 1, 1);
            }
            break;
        }
        case 'snow':
        case 'whiteout':
        case 'blizzard': {
            const count = mutation.fx === 'blizzard' ? 16 : mutation.fx === 'whiteout' ? 12 : 8;
            for (let i = 0; i < count + boost; i++) {
                const x = hash(seed, i, 0) % w;
                const y = (hash(seed, i, 1) + step * (1 + (i % 2))) % h;
                px(ctx, x, y, c(i), 1, 1);
                if (i % 4 === 0) {
                    px(ctx, x - 1, y, c(i + 1), 1, 1);
                    px(ctx, x + 1, y, c(i + 1), 1, 1);
                    px(ctx, x, y - 1, c(i + 1), 1, 1);
                    px(ctx, x, y + 1, c(i + 1), 1, 1);
                }
            }
            if (mutation.fx === 'blizzard') {
                for (let i = 0; i < 5; i++) {
                    const x = ((step * 3 + hash(seed, i, 3)) % (w + 8)) - 4;
                    const y = 2 + (hash(seed, i, 4) % (h - 4));
                    px(ctx, x, y, c(2), 3, 1);
                }
            }
            else {
                for (let x = 2; x < w - 2; x += 3)
                    if (hash(seed, x, step) % 4 === 0)
                        px(ctx, x, h - 2, c(2), 2, 1);
            }
            break;
        }
        case 'rain':
        case 'downpour': {
            const count = mutation.fx === 'downpour' ? 15 : 8;
            for (let i = 0; i < count + boost; i++) {
                const x = (hash(seed, i, 0) + step * (i % 2 ? 1 : -1)) % w;
                const y = (hash(seed, i, 1) + step * 2) % h;
                px(ctx, x, y, c(i), 1, 2);
                if (y > h - 5)
                    px(ctx, x - 1, h - 2, c(1), 1, 1);
            }
            if (mutation.fx === 'downpour')
                for (let x = 2; x < w - 2; x += 2)
                    if (hash(seed, x, step) % 3 === 0)
                        px(ctx, x, h - 2, c(2), 2, 1);
            break;
        }
        case 'monsoon': {
            for (let i = 0; i < 10 + boost; i++) {
                const x = (hash(seed, i, 0) + step) % w;
                const y = (hash(seed, i, 1) + step * 2) % h;
                px(ctx, x, y, c(i), 1, 2);
            }
            for (let x = 2; x < w - 2; x++) {
                const y = h - 5 + Math.round(Math.sin(x * 0.7 + step * 0.5) * 2);
                px(ctx, x, y, c(0), 1, 4);
                px(ctx, x, y, c(2), 1, 1);
            }
            break;
        }
        case 'sand': {
            for (let i = 0; i < 13 + boost; i++) {
                const x = ((hash(seed, i, 0) + step * 3) % (w + 6)) - 3;
                const y = 2 + (hash(seed, i, 1) % (h - 4));
                px(ctx, x, y, c(i), i % 4 === 0 ? 2 : 1, 1);
            }
            break;
        }
        case 'heat': {
            for (let row = 3; row < h - 3; row += 3)
                for (let x = 2; x < w - 2; x += 2) {
                    const y = row + Math.round(Math.sin(x * 0.8 + step * 0.6 + row));
                    px(ctx, x, y, c(row), 1, 1);
                }
            break;
        }
        case 'spiral': {
            const cx = w / 2;
            const cy = h / 2;
            for (let i = 0; i < 15 + boost; i++) {
                const a = i * 0.52 + step * 0.18;
                const rad = 1 + (i % 6) * 1.05;
                px(ctx, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * 1.15, c(i), i % 4 === 0 ? 2 : 1, 1);
            }
            break;
        }
        case 'frost': {
            const reach = 2 + ((step + seed) % 7);
            for (let x = 2; x < w - 2; x += 2) {
                px(ctx, x, 1, c(0), 1, Math.min(3, reach));
                px(ctx, x, h - 2, c(0), 1, Math.min(3, 8 - reach));
            }
            for (let y = 2; y < h - 2; y += 2) {
                px(ctx, 1, y, c(1), Math.min(3, reach), 1);
                px(ctx, w - 2, y, c(1), Math.min(3, 8 - reach), 1);
            }
            for (let x = 3; x < w - 3; x += 3)
                px(ctx, x, h - 3, c(2), 1, 2);
            break;
        }
        case 'hail': {
            for (let i = 0; i < 5 + boost; i++) {
                const x = hash(seed, i, 0) % w;
                const y = (hash(seed, i, 1) + step * 3) % h;
                px(ctx, x, y, c(2), 2, 2);
                px(ctx, x, y, c(0), 1, 1);
            }
            break;
        }
        case 'shard': {
            for (let k = 0; k < 6; k++) {
                const col = c(k);
                px(ctx, 2 + k, 2 + k, col);
                px(ctx, w - 3 - k, 2 + k, col);
                px(ctx, 2 + k, h - 3 - k, col);
                px(ctx, w - 3 - k, h - 3 - k, col);
            }
            for (let k = 0; k < 3; k++)
                px(ctx, 4 + k * 3, 8 + ((step + k) % 3), c(2), 1, 1);
            break;
        }
        case 'noise': {
            for (let i = 0; i < 18; i++) {
                const x = hash(seed, i, step) % w;
                const y = hash(seed, i, step + 1) % h;
                px(ctx, x, y, c(i), i % 5 === 0 ? 2 : 1, 1);
            }
            break;
        }
        case 'bolt': {
            if ((step + seed) % 7 < 5) {
                let x = 4 + (hash(seed, step, 0) % (w - 8));
                px(ctx, x, 2, c(2), 1, 2);
                for (let y = 4; y < h - 2; y += 2) {
                    x += (hash(seed, y, step) % 3) - 1;
                    x = Math.max(2, Math.min(w - 3, x));
                    px(ctx, x, y, c(2), 1, 2);
                    if (y === 8)
                        px(ctx, x + 1, y + 1, c(1), 2, 1);
                }
            }
            break;
        }
        case 'storm': {
            for (let x = 2; x < w - 2; x += 2)
                px(ctx, x, 2 + ((x + step) % 2), c(0), 2, 1);
            for (let i = 0; i < 7; i++) {
                const x = (hash(seed, i, 0) + step) % w;
                const y = (hash(seed, i, 1) + step * 2) % h;
                px(ctx, x, y, c(1), 1, 2);
            }
            if ((step + seed) % 9 < 3) {
                let x = 6 + (hash(seed, step, 0) % Math.max(1, w - 12));
                for (let y = 4; y < h - 4; y += 2) {
                    x += (hash(seed, y, step) % 3) - 1;
                    x = Math.max(2, Math.min(w - 3, x));
                    px(ctx, x, y, c(2), 1, 2);
                }
            }
            break;
        }
        case 'star': {
            const tick = Math.floor(step / 4);
            for (let i = 0; i < 5 + boost; i++) {
                const x = 3 + (hash(seed, i, tick) % (w - 6));
                const y = 3 + (hash(seed, i, tick + 1) % (h - 6));
                px(ctx, x, y, c(i), 1, 1);
                if ((step + i) % 6 < 4) {
                    px(ctx, x - 1, y, c(i + 1));
                    px(ctx, x + 1, y, c(i + 1));
                    px(ctx, x, y - 1, c(i + 1));
                    px(ctx, x, y + 1, c(i + 1));
                }
            }
            break;
        }
        case 'aurora': {
            for (let band = 0; band < 3; band++)
                for (let x = 2; x < w - 2; x++) {
                    const y = 4 + band * 5 + Math.round(Math.sin(x * 0.7 + step * 0.5 + band * 2) * 2);
                    px(ctx, x, y, c(band), 1, 2);
                }
            break;
        }
        case 'void': {
            for (let x = 2; x < w - 2; x++) {
                const y = h - 5 + Math.round(Math.sin(x * 0.6 + step * 0.6) * 2);
                px(ctx, x, y, c(1), 1, 5);
                px(ctx, x, y, c(2), 1, 1);
            }
            for (let i = 0; i < 4; i++)
                px(ctx, 3 + (hash(seed, i, step) % (w - 6)), 3 + (hash(seed, i, step + 1) % Math.max(1, h - 8)), c(0));
            break;
        }
        case 'comet': {
            const cycle = (step + seed) % (w + 8);
            const x = w - 2 - cycle;
            const y = 1 + cycle;
            for (let k = 0; k < 5; k++)
                px(ctx, x + k, y - k, c(k), k < 2 ? 2 : 1, 1);
            px(ctx, x, y, c(2), 2, 2);
            break;
        }
        case 'meteor': {
            for (let i = 0; i < 3; i++) {
                const cycle = (step * 2 + seed + i * 7) % (w + 10);
                const x = w - 2 - cycle;
                const y = 1 + cycle;
                for (let k = 0; k < 4; k++)
                    px(ctx, x + k, y - k, c(i + k), 1, 1);
                px(ctx, x, y, c(2), 2, 1);
            }
            break;
        }
        case 'burst': {
            const phase = (step + seed) % 10;
            const rad = 1 + phase * 0.75;
            const cx = w / 2;
            const cy = h / 2;
            for (let i = 0; i < 8; i++) {
                const a = i * Math.PI / 4;
                px(ctx, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * 1.1, c(i));
            }
            if (phase > 5)
                for (let i = 0; i < 8; i++) {
                    const a = i * Math.PI / 4 + 0.2;
                    px(ctx, cx + Math.cos(a) * (rad + 1), cy + Math.sin(a) * (rad + 1) * 1.1, c(i + 1));
                }
            break;
        }
        case 'prism': {
            for (let x = 2; x < w - 2; x++) {
                const band = ((x + Math.floor(step / 2)) / 3) | 0;
                const y0 = 3 + ((x * 3 + step) % 6);
                px(ctx, x, y0, c(band), 1, 3);
                const y1 = h - 4 - ((x * 2 + step) % 6);
                px(ctx, w - 1 - x, y1, c(band + 1), 1, 2);
            }
            break;
        }
        case 'ember': {
            for (let i = 0; i < 9 + boost; i++) {
                const x = 2 + (hash(seed, i, 0) % (w - 4));
                const y = h - 3 - ((hash(seed, i, 1) + step * (1 + (i % 2))) % (h - 6));
                px(ctx, x, y, c(i), i % 3 === 0 ? 2 : 1, 1);
            }
            break;
        }
        case 'lava': {
            const cracks = [[2, h - 2, 5, h - 8], [6, h - 2, 8, h - 10], [11, h - 2, 10, h - 9], [14, h - 2, 12, h - 11]];
            for (const [x0, y0, x1, y1] of cracks) {
                const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
                for (let k = 0; k <= steps; k++) {
                    const x = x0 + Math.round(((x1 - x0) * k) / steps);
                    const y = y0 + Math.round(((y1 - y0) * k) / steps);
                    px(ctx, x, y, c(k % 3 === 0 ? 2 : 0));
                }
            }
            for (let i = 0; i < 5; i++)
                px(ctx, 2 + (hash(seed, i, step) % (w - 4)), h - 4 - ((step + i * 3) % (h - 6)), c(1));
            break;
        }
        case 'flare': {
            const cx = w / 2;
            const cy = h / 2;
            px(ctx, cx - 1, cy - 1, c(1), 3, 3);
            px(ctx, cx, cy, c(2));
            for (let i = 0; i < 8; i++) {
                const a = (i * Math.PI) / 4 + step * 0.08;
                const len = 2 + ((i + step) % 2);
                for (let k = 1; k <= len; k++)
                    px(ctx, cx + Math.cos(a) * k, cy + Math.sin(a) * k, c(k === len ? 2 : 0));
            }
            break;
        }
        case 'eclipse': {
            const cx = w / 2;
            const cy = 7;
            const r = 4;
            for (let y = -r; y <= r; y++)
                for (let x = -r; x <= r; x++)
                    if (x * x + y * y <= r * r)
                        px(ctx, cx + x, cy + y, c(1));
            for (let a = 0; a < Math.PI * 2; a += 0.4) {
                if ((step + Math.floor(a * 4)) % 5 < 3)
                    px(ctx, cx + Math.cos(a) * (r + 1), cy + Math.sin(a) * (r + 1), c(0));
            }
            for (let i = 0; i < 4; i++)
                px(ctx, 2 + (hash(seed, i, step) % (w - 4)), h - 4 - (hash(seed, i, step + 1) % Math.max(1, h - 8)), c(2));
            break;
        }
        case 'tide': {
            for (let x = 2; x < w - 2; x++) {
                const y = h - 4 + Math.round(Math.sin(x * 0.7 + step * 0.5) * 2);
                px(ctx, x, y, c(0), 1, 4);
                px(ctx, x, y, c(2), 1, 1);
            }
            for (let i = 0; i < 4; i++)
                px(ctx, 3 + (hash(seed, i, step) % (w - 6)), h - 8 - ((step + i * 2) % 4), c(1));
            break;
        }
        default:
            break;
    }
}

/* ---------- aura around the tray ---------- */

const linePx = (ctx, x0, y0, x1, y1, c) => {
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    let x = x0;
    let y = y0;
    for (;;) {
        px(ctx, x, y, c);
        if (x === x1 && y === y1)
            break;
        const e2 = 2 * err;
        if (e2 > -dy) {
            err -= dy;
            x += sx;
        }
        if (e2 < dx) {
            err += dx;
            y += sy;
        }
    }
};

function auraFrame(ctx, w, h, c, step) {
    for (let x = 0; x < w; x += 2) {
        px(ctx, x, 0, c((x + step) % 4 < 2 ? 0 : 1));
        px(ctx, x, h - 1, c((x - step + 8) % 4 < 2 ? 1 : 0));
    }
    for (let y = 0; y < h; y += 2) {
        px(ctx, 0, y, c((y + step) % 4 < 2 ? 0 : 1));
        px(ctx, w - 1, y, c((y - step + 8) % 4 < 2 ? 1 : 0));
    }
    px(ctx, 0, 0, c(2), 2, 2);
    px(ctx, w - 2, 0, c(2), 2, 2);
    px(ctx, 0, h - 2, c(2), 2, 2);
    px(ctx, w - 2, h - 2, c(2), 2, 2);
}

function auraMotes(ctx, w, h, c, step, seed, n = 18) {
    for (let i = 0; i < n; i++) {
        const x = hash(seed, i, step) % w;
        const y = hash(seed, i, step + 1) % h;
        if (x < 7 || x > w - 8 || y < 7 || y > h - 8)
            px(ctx, x, y, c(i), i % 6 === 0 ? 2 : 1, 1);
    }
}

function auraRain(ctx, w, h, c, step, seed, n) {
    for (let i = 0; i < n; i++) {
        const x = (hash(seed, i, 0) + step * 2) % w;
        const y = (hash(seed, i, 1) + step * 3) % h;
        px(ctx, x, y, c(i), 1, 2);
        px(ctx, x - 1, y + 1, c(i), 1, 1);
    }
}

function auraWaves(ctx, w, h, c, step) {
    for (let x = 0; x < w; x++) {
        const y = h - 3 + Math.round(Math.sin(x * 0.28 + step * 0.4) * 2);
        px(ctx, x, y, c(0), 1, 3);
        px(ctx, x, y, c(2), 1, 1);
    }
    for (let x = 2; x < w - 2; x += 4)
        px(ctx, x, h - 6, c(1), 2, 1);
}

function auraDrift(ctx, w, h, c, seed) {
    for (let x = 2; x < w - 2; x += 2) {
        const height = 1 + (hash(seed, x, 0) % 3);
        for (let k = 0; k < height; k++)
            px(ctx, x, h - 1 - k, c(k === height - 1 ? 2 : 0), 2, 1);
    }
}

function auraIcicles(ctx, w, h, c, step, seed) {
    for (let x = 1; x < w - 1; x += 3) {
        const len = 2 + (hash(seed, x, 0) % 4);
        for (let k = 0; k < len; k++)
            px(ctx, x, k, k === len - 1 ? c(2) : c(0));
        if (hash(seed, x, step) % 4 === 0)
            px(ctx, x, len, c(1));
    }
    for (let y = 0; y < 5; y += 2) {
        px(ctx, 0, y, c(1), 2, 1);
        px(ctx, w - 2, y, c(1), 2, 1);
    }
}

function auraCurtains(ctx, w, h, c, step, seed) {
    for (let band = 0; band < 3; band++) {
        const base = 1 + band;
        for (let x = 0; x < w; x++) {
            const len = 2 + Math.round(Math.sin(x * 0.16 + step * 0.25 + band * 2) * 2) + (hash(seed, x, band) % 2);
            for (let k = 0; k < len; k++)
                px(ctx, x, base + k, c(band), 1, 1);
            if ((x + step + band) % 9 === 0)
                px(ctx, x, base + len, c(2), 1, 1);
        }
    }
}

function auraBolt(ctx, w, h, c, step, seed) {
    if ((step + seed) % 9 > 5)
        return;
    let x = 2 + (hash(seed, step, 0) % Math.max(1, w - 4));
    for (let y = 0; y < h - 2; y += 2) {
        x += (hash(seed, y, step) % 3) - 1;
        x = Math.max(1, Math.min(w - 2, x));
        px(ctx, x, y, c(2), 1, 2);
        if (y === 4 || y === 8) {
            let bx = x;
            let by = y;
            for (let k = 0; k < 4; k++) {
                bx += k % 2 ? 1 : -1;
                by += 1;
                px(ctx, Math.max(1, Math.min(w - 2, bx)), by, c(1), 1, 1);
            }
        }
    }
}

function auraStars(ctx, w, h, c, step, seed, n = 22) {
    const tick = Math.floor(step / 5);
    for (let i = 0; i < n; i++) {
        const x = hash(seed, i, tick) % w;
        const y = hash(seed, i, tick + 1) % h;
        if (x < 8 || x > w - 9 || y < 8 || y > h - 9) {
            px(ctx, x, y, c(i));
            if ((step + i) % 8 < 4) {
                px(ctx, x - 1, y, c(i + 1));
                px(ctx, x + 1, y, c(i + 1));
                px(ctx, x, y - 1, c(i + 1));
                px(ctx, x, y + 1, c(i + 1));
            }
        }
    }
}

function auraSpiral(ctx, cx, cy, radius, step, c, dir = 1) {
    for (let i = 0; i < 28; i++) {
        const a = i * 0.55 * dir + step * 0.18;
        const r = i * (radius / 28);
        px(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, c(i), i % 5 === 0 ? 2 : 1, 1);
    }
}

function auraRing(ctx, cx, cy, radius, c, step) {
    for (let a = 0; a < Math.PI * 2; a += 0.22)
        px(ctx, cx + Math.cos(a) * radius, cy + Math.sin(a) * radius, c(Math.floor(a * 3)), step % 4 < 2 ? 2 : 1, 1);
}

function auraComets(ctx, w, h, c, step, seed, n = 2) {
    for (let i = 0; i < n; i++) {
        const cycle = (step * 2 + seed + i * 31) % (w + 24);
        const x = w - 2 - cycle;
        const y = 2 + i * 4;
        for (let k = 0; k < 7; k++)
            px(ctx, x + k, y + k, c(k === 0 ? 2 : k < 3 ? 1 : 0), k < 2 ? 2 : 1, 1);
        px(ctx, x, y, c(2), 2, 2);
    }
}

function drawAura(ctx, w, h, step, mutation, seed) {
    if (!w || !h)
        return;
    const pal = paletteOf(mutation);
    const c = (i) => pal[((i % pal.length) + pal.length) % pal.length];
    const power = mutation.luck;
    auraFrame(ctx, w, h, c, step);

    switch (mutation.fx) {
        case 'golden': {
            const cx = w - 8;
            const cy = 7;
            const r = 4;
            for (let y = -r; y <= r; y++)
                for (let x = -r; x <= r; x++)
                    if (x * x + y * y <= r * r)
                        px(ctx, cx + x, cy + y, c(x + y < 0 ? 1 : 0));
            px(ctx, cx - 1, cy - 1, c(2), 3, 3);
            for (let i = 0; i < 12; i++) {
                const a = (i * Math.PI) / 6 + step * 0.04;
                px(ctx, cx + Math.cos(a) * (r + 2), cy + Math.sin(a) * (r + 2), c(2));
            }
            for (let x = 0; x < w; x += 2)
                px(ctx, x, h - 2, c(x % 4 === 0 ? 2 : 0), 2, 1);
            auraMotes(ctx, w, h, c, step, seed, 16);
            break;
        }
        case 'sun': {
            const cx = w - 8;
            const cy = 7;
            const r = 3;
            for (let y = -r; y <= r; y++)
                for (let x = -r; x <= r; x++)
                    if (x * x + y * y <= r * r)
                        px(ctx, cx + x, cy + y, c(1));
            px(ctx, cx, cy, c(2));
            for (let i = 0; i < 10; i++) {
                const a = (i * Math.PI) / 5 + step * 0.06;
                const len = 3 + (i % 2);
                linePx(ctx, cx + Math.round(Math.cos(a) * (r + 1)), cy + Math.round(Math.sin(a) * (r + 1)), cx + Math.round(Math.cos(a) * (r + len)), cy + Math.round(Math.sin(a) * (r + len)), c(2));
            }
            auraMotes(ctx, w, h, c, step, seed, 14);
            break;
        }
        case 'wind': {
            for (let i = 0; i < 14; i++) {
                const y = 2 + (hash(seed, i, 0) % Math.max(1, h - 4));
                const x = ((step * 3 + hash(seed, i, 1)) % (w + 16)) - 8;
                px(ctx, x, y, c(i), 4 + (i % 3), 1);
                if (i % 3 === 0)
                    px(ctx, x + 2, y + 1, c(i + 1), 2, 1);
            }
            auraMotes(ctx, w, h, c, step, seed, 8);
            break;
        }
        case 'rain':
        case 'downpour': {
            const heavy = mutation.fx === 'downpour';
            auraRain(ctx, w, h, c, step, seed, heavy ? 44 : 26);
            if (heavy)
                for (let x = 0; x < w; x++) {
                    px(ctx, x, h - 2, c(0), 1, 2);
                    if (x % 3 === 0)
                        px(ctx, x, h - 3, c(2), 1, 1);
                }
            else
                for (let x = 3; x < w - 3; x += 6)
                    if (hash(seed, x, step) % 3 === 0)
                        px(ctx, x, h - 2, c(1), 3, 1);
            auraMotes(ctx, w, h, c, step, seed, 8);
            break;
        }
        case 'monsoon': {
            auraRain(ctx, w, h, c, step, seed, 34);
            auraWaves(ctx, w, h, c, step);
            auraMotes(ctx, w, h, c, step, seed, 8);
            break;
        }
        case 'snow':
        case 'whiteout': {
            const dense = mutation.fx === 'whiteout';
            for (let i = 0; i < (dense ? 44 : 28); i++) {
                const x = hash(seed, i, 0) % w;
                const y = (hash(seed, i, 1) + step * (1 + (i % 2))) % h;
                px(ctx, x, y, c(i), 1, 1);
                if (i % 4 === 0) {
                    px(ctx, x - 1, y, c(2));
                    px(ctx, x + 1, y, c(2));
                    px(ctx, x, y - 1, c(2));
                    px(ctx, x, y + 1, c(2));
                }
            }
            auraDrift(ctx, w, h, c, seed);
            break;
        }
        case 'frost': {
            auraIcicles(ctx, w, h, c, step, seed);
            auraDrift(ctx, w, h, c, seed);
            break;
        }
        case 'blizzard': {
            for (let i = 0; i < 38; i++) {
                const x = ((hash(seed, i, 0) + step * 4) % (w + 8)) - 4;
                const y = 1 + (hash(seed, i, 1) % Math.max(1, h - 2));
                px(ctx, x, y, c(i), 2, 1);
            }
            auraDrift(ctx, w, h, c, seed);
            break;
        }
        case 'mist': {
            for (let i = 0; i < 5; i++) {
                const y = i < 2 ? 2 + i : h - 3 - (i - 2);
                for (let x = (step + i * 7) % 6; x < w; x += 6)
                    px(ctx, x, y, c(i), 4, 1);
            }
            auraMotes(ctx, w, h, c, step, seed, 12);
            break;
        }
        case 'ghost': {
            const bob = Math.round(Math.sin(step * 0.3 + seed));
            drawMotif(ctx, MOTIFS.ghost, 3, 2 + bob, c);
            drawMotif(ctx, MOTIFS.ghost, w - 8, 2 - bob, c);
            auraMotes(ctx, w, h, c, step, seed, 16);
            break;
        }
        case 'noise': {
            for (let i = 0; i < 60; i++) {
                const x = hash(seed, i, step) % w;
                const y = hash(seed, i, step + 1) % h;
                px(ctx, x, y, c(i), i % 4 === 0 ? 2 : 1, 1);
            }
            break;
        }
        case 'bolt': {
            auraBolt(ctx, w, h, c, step, seed);
            auraRain(ctx, w, h, c, step, seed, 12);
            auraMotes(ctx, w, h, c, step, seed, 8);
            break;
        }
        case 'storm': {
            for (let x = 0; x < w; x += 2)
                px(ctx, x, 1 + ((x + step) % 2), c(3), 2, 2);
            auraRain(ctx, w, h, c, step, seed, 28);
            auraBolt(ctx, w, h, c, step, seed);
            auraMotes(ctx, w, h, c, step, seed, 8);
            break;
        }
        case 'spiral': {
            auraSpiral(ctx, 6, h / 2, Math.min(w, h) * 0.36, step, c, 1);
            auraSpiral(ctx, w - 7, h / 2, Math.min(w, h) * 0.36, step, c, -1);
            auraMotes(ctx, w, h, c, step, seed, 10);
            break;
        }
        case 'heat': {
            for (let line = 0; line < 4; line++)
                for (let x = 0; x < w; x += 2) {
                    const y = h - 3 - line * 2 - Math.round(Math.abs(Math.sin(x * 0.3 + step * 0.4 + line)) * 3);
                    px(ctx, x, y, c(line % 3), 1, 1);
                }
            auraMotes(ctx, w, h, c, step, seed, 8);
            break;
        }
        case 'sand': {
            for (let i = 0; i < 42; i++) {
                const x = ((hash(seed, i, 0) + step * 5) % (w + 10)) - 5;
                const y = hash(seed, i, 1) % h;
                if (y < 8 || y > h - 9)
                    px(ctx, x, y, c(i), i % 4 === 0 ? 3 : 2, 1);
            }
            auraMotes(ctx, w, h, c, step, seed, 8);
            break;
        }
        case 'star': {
            auraStars(ctx, w, h, c, step, seed, 26);
            auraComets(ctx, w, h, c, step, seed, 1);
            break;
        }
        case 'aurora': {
            auraCurtains(ctx, w, h, c, step, seed);
            auraStars(ctx, w, h, c, step, seed, 14);
            break;
        }
        case 'void': {
            for (let x = 0; x < w; x += 3) {
                px(ctx, x, 0, c(1), 3, 2);
                px(ctx, x, h - 2, c(1), 3, 2);
            }
            for (let y = 0; y < h; y += 3) {
                px(ctx, 0, y, c(1), 2, 3);
                px(ctx, w - 2, y, c(1), 2, 3);
            }
            for (let x = 0; x < w; x += 4) {
                px(ctx, x, 2, c(2), 2, 1);
                px(ctx, x, h - 3, c(2), 2, 1);
            }
            for (let y = 0; y < h; y += 4) {
                px(ctx, 2, y, c(2), 1, 2);
                px(ctx, w - 3, y, c(2), 1, 2);
            }
            auraMotes(ctx, w, h, c, step, seed, 10);
            break;
        }
        case 'comet': {
            auraComets(ctx, w, h, c, step, seed, power >= 6 ? 3 : 2);
            auraStars(ctx, w, h, c, step, seed, 12);
            break;
        }
        case 'burst': {
            const phase = (step + seed) % 12;
            const radius = 3 + phase;
            auraRing(ctx, 4, 4, radius, c, step);
            auraRing(ctx, w - 5, h - 5, radius + 1, c, step);
            if (phase > 6) {
                auraRing(ctx, 4, 4, radius + 2, c, step);
                auraRing(ctx, w - 5, h - 5, radius + 3, c, step);
            }
            auraMotes(ctx, w, h, c, step, seed, 12);
            break;
        }
        case 'meteor': {
            auraComets(ctx, w, h, c, step, seed, power >= 8 ? 5 : 3);
            for (let i = 0; i < 22; i++) {
                const x = hash(seed, i, step) % w;
                const y = hash(seed, i, step + 1) % h;
                if (x < 8 || x > w - 9 || y < 8 || y > h - 9)
                    px(ctx, x, y, c(i), i % 3 === 0 ? 2 : 1, 1);
            }
            break;
        }
        default:
            auraMotes(ctx, w, h, c, step, seed, 18);
            break;
    }
}

export { TILE_W, TILE_H };
