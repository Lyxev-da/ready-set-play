/**
 * 32×40 hand-plotted pixel art for the sixteen cards, plus the card back.
 * Style rules: one bold silhouette, a dark 1px outline, three or four flat
 * colours, no dither noise. Everything is integer-aligned.
 */

const INK = '#090711';
const WHITE = '#ffffff';

const DIGITS = {
    0: ['111', '101', '101', '101', '111'],
    1: ['010', '110', '010', '010', '111'],
    2: ['111', '001', '111', '100', '111'],
    3: ['111', '001', '111', '001', '111'],
    4: ['101', '101', '111', '001', '001'],
    5: ['111', '100', '111', '001', '111'],
    6: ['111', '100', '111', '101', '111'],
    7: ['111', '001', '010', '010', '010'],
    8: ['111', '101', '111', '101', '111'],
    9: ['111', '101', '111', '001', '111'],
};

const px = (ctx, x, y, color, w = 1, h = 1) => {
    ctx.fillStyle = color;
    ctx.fillRect(x | 0, y | 0, w, h);
};

const rect = (ctx, x, y, w, h, color) => px(ctx, x, y, color, w, h);

const line = (ctx, x0, y0, x1, y1, color) => {
    x0 |= 0;
    y0 |= 0;
    x1 |= 0;
    y1 |= 0;
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
        px(ctx, x0, y0, color);
        if (x0 === x1 && y0 === y1)
            break;
        const e2 = 2 * err;
        if (e2 >= dy) {
            err += dy;
            x0 += sx;
        }
        if (e2 <= dx) {
            err += dx;
            y0 += sy;
        }
    }
};

const disc = (ctx, cx, cy, r, color) => {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
        for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
            const dx = x + 0.5 - cx;
            const dy = y + 0.5 - cy;
            if (dx * dx + dy * dy <= r * r)
                px(ctx, x, y, color);
        }
    }
};

/* ---------- bold-shape helpers ---------- */

const outlineRect = (ctx, x, y, w, h, fill) => {
    rect(ctx, x, y, w, h, INK);
    rect(ctx, x + 1, y + 1, w - 2, h - 2, fill);
};

const outlineDisc = (ctx, cx, cy, r, fill) => {
    disc(ctx, cx, cy, r, INK);
    disc(ctx, cx, cy, r - 1, fill);
};

const blockDigit = (ctx, n, x, y, scale, fill) => {
    const map = DIGITS[n];
    for (let row = 0; row < map.length; row++) {
        for (let col = 0; col < map[row].length; col++) {
            if (map[row][col] !== '1')
                continue;
            rect(ctx, x + col * scale - 1, y + row * scale - 1, scale + 2, scale + 2, INK);
        }
    }
    for (let row = 0; row < map.length; row++) {
        for (let col = 0; col < map[row].length; col++) {
            if (map[row][col] === '1')
                rect(ctx, x + col * scale, y + row * scale, scale, scale, fill);
        }
    }
};

const star = (ctx, x, y, color, size = 1) => {
    px(ctx, x, y, color, size, size);
    px(ctx, x - size, y, color, size, size);
    px(ctx, x + size, y, color, size, size);
    px(ctx, x, y - size, color, size, size);
    px(ctx, x, y + size, color, size, size);
};

const starOutlined = (ctx, x, y, color, size = 2) => {
    px(ctx, x, y, INK, size + 2, size + 2);
    star(ctx, x, y, color, size);
};

const base = (ctx, w, h, bg, edge) => {
    rect(ctx, 0, 0, w, h, bg);
    rect(ctx, 0, 0, w, 2, edge);
    rect(ctx, 0, h - 2, w, 2, edge);
    rect(ctx, 0, 0, 2, h, edge);
    rect(ctx, w - 2, 0, 2, h, edge);
    rect(ctx, 2, 2, w - 4, h - 4, INK);
    rect(ctx, 3, 3, w - 6, h - 6, bg);
};

const arrowUp = (ctx, x, y, color) => {
    rect(ctx, x - 1, y - 9, 4, 12, INK);
    rect(ctx, x, y - 8, 2, 10, color);
    for (let i = 0; i < 5; i++) {
        px(ctx, x - 1 - i, y - 9 + i, INK, 2, 2);
        px(ctx, x + 2 + i, y - 9 + i, INK, 2, 2);
    }
    for (let i = 0; i < 4; i++) {
        px(ctx, x - i, y - 8 + i, color, 2, 2);
        px(ctx, x + 1 + i, y - 8 + i, color, 2, 2);
    }
};

/* ---------- the sixteen card illustrations ---------- */

const ART = {
    lucky_seven(ctx, w, h) {
        base(ctx, w, h, '#17120a', '#8a4a0c');
        blockDigit(ctx, 7, 11, 8, 4, '#ffd04a');
        px(ctx, 13, 10, '#fff4b0', 2, 2);
        starOutlined(ctx, 7, 9, '#fff4b0', 2);
        outlineDisc(ctx, 25, 27, 4, '#ffd04a');
        px(ctx, 24, 26, '#8a4a0c', 3, 3);
        px(ctx, 9, 31, '#58cf7f', 3, 2);
        px(ctx, 8, 33, '#2fa866', 5, 2);
    },
    odd_ball(ctx, w, h) {
        base(ctx, w, h, '#101820', '#2450b0');
        outlineRect(ctx, 6, 8, 20, 24, '#f4ecd8');
        for (const [x, y] of [[10, 13], [22, 13], [16, 19], [10, 25], [22, 25]])
            rect(ctx, x, y, 3, 3, INK);
        starOutlined(ctx, 6, 7, '#8eeae8', 2);
    },
    mirror_mirror(ctx, w, h) {
        base(ctx, w, h, '#0d1522', '#49bcd1');
        for (let y = 7; y <= 33; y++) {
            const t = 1 - Math.abs(y - 20) / 13;
            const half = Math.round(t * 11);
            line(ctx, 16 - half, y, 16 + half, y, INK);
            if (half > 1) {
                line(ctx, 16 - half + 1, y, 15, y, '#58a0f7');
                line(ctx, 16, y, 16 + half - 1, y, '#ff9ae0');
            }
        }
        rect(ctx, 15, 9, 2, 22, WHITE);
        outlineDisc(ctx, 16, 20, 4, '#ffd04a');
        px(ctx, 15, 19, '#fff4b0', 2, 2);
        starOutlined(ctx, 5, 8, '#8eeae8', 2);
        starOutlined(ctx, 27, 32, '#ff9ae0', 2);
    },
    even_keel(ctx, w, h) {
        base(ctx, w, h, '#11170f', '#58cf7f');
        outlineRect(ctx, 15, 6, 2, 26, '#c9c0ae');
        outlineRect(ctx, 4, 11, 24, 2, '#c9c0ae');
        line(ctx, 5, 13, 3, 23, '#a3a7bb');
        line(ctx, 27, 13, 29, 23, '#a3a7bb');
        outlineRect(ctx, 1, 24, 11, 4, '#58cf7f');
        outlineRect(ctx, 20, 24, 11, 4, '#58cf7f');
        blockDigit(ctx, 2, 4, 25, 1, INK);
        blockDigit(ctx, 8, 23, 25, 1, INK);
        outlineRect(ctx, 12, 32, 8, 3, '#c9c0ae');
        starOutlined(ctx, 26, 7, '#a4f5a8', 2);
    },
    second_chance(ctx, w, h) {
        base(ctx, w, h, '#171021', '#8a45d8');
        outlineRect(ctx, 7, 6, 18, 3, '#ffd04a');
        outlineRect(ctx, 7, 31, 18, 3, '#ffd04a');
        for (let i = 0; i < 11; i++) {
            line(ctx, 8 + i, 9 + i, 23 - i, 9 + i, INK);
            line(ctx, 8 + i, 31 - i, 23 - i, 31 - i, INK);
            if (i > 0) {
                line(ctx, 9 + i, 9 + i, 22 - i, 9 + i, '#e2bcff');
                line(ctx, 9 + i, 31 - i, 22 - i, 31 - i, '#e2bcff');
            }
        }
        px(ctx, 14, 19, '#ffd04a', 4, 3);
        px(ctx, 13, 22, '#ffd04a', 6, 2);
        px(ctx, 15, 16, '#fff4b0', 2, 2);
        starOutlined(ctx, 5, 8, '#ffffff', 2);
    },
    collector(ctx, w, h) {
        base(ctx, w, h, '#14100c', '#c7791f');
        outlineDisc(ctx, 14, 16, 10, '#4b3a20');
        disc(ctx, 14, 16, 8, '#0b0812');
        blockDigit(ctx, 7, 12, 12, 2, '#ffd04a');
        outlineRect(ctx, 21, 23, 4, 10, '#c9c0ae');
        outlineRect(ctx, 25, 30, 4, 4, '#c9c0ae');
        starOutlined(ctx, 25, 8, '#fff4b0', 2);
    },
    nudge_drip(ctx, w, h) {
        base(ctx, w, h, '#0c1620', '#58a0f7');
        outlineRect(ctx, 12, 14, 15, 15, '#f4ecd8');
        for (const [x, y] of [[15, 17], [22, 17], [18, 21], [15, 25], [22, 25]])
            rect(ctx, x, y, 3, 3, INK);
        rect(ctx, 2, 19, 8, 3, INK);
        rect(ctx, 3, 20, 6, 1, '#8eeae8');
        for (let i = 0; i < 4; i++) {
            px(ctx, 8 + i, 18 - i * 2, INK, 3, 3);
            px(ctx, 9 + i, 19 - i * 2, '#8eeae8', 1, 1);
        }
        px(ctx, 23, 6, INK, 3, 5);
        px(ctx, 24, 7, '#8eeae8', 1, 3);
        px(ctx, 6, 29, INK, 2, 3);
        px(ctx, 6, 29, '#58a0f7', 1, 2);
    },
    double_down(ctx, w, h) {
        base(ctx, w, h, '#1a1208', '#c7791f');
        outlineDisc(ctx, 16, 26, 7, '#ffd04a');
        disc(ctx, 16, 26, 4, '#c7791f');
        px(ctx, 15, 24, '#fff4b0', 2, 3);
        arrowUp(ctx, 8, 17, '#58cf7f');
        rect(ctx, 22, 9, 3, 9, INK);
        rect(ctx, 23, 10, 1, 7, '#f5627f');
        for (let i = 0; i < 4; i++) {
            px(ctx, 22 - i, 18 + i, INK, 3, 2);
            px(ctx, 23 - i, 18 + i, '#f5627f', 1, 1);
        }
        starOutlined(ctx, 25, 7, '#fff4b0', 2);
    },
    weather_vane(ctx, w, h) {
        base(ctx, w, h, '#0d1b2c', '#8eeae8');
        outlineDisc(ctx, 16, 20, 12, '#14283d');
        disc(ctx, 16, 20, 10, '#0d1b2c');
        for (const [x, y] of [[16, 8], [16, 32], [4, 20], [28, 20]]) {
            px(ctx, x - 1, y - 1, INK, 3, 3);
            px(ctx, x, y, '#ffd04a', 1, 1);
        }
        line(ctx, 8, 28, 24, 12, INK);
        line(ctx, 8, 28, 24, 12, '#8eeae8');
        for (let i = 0; i < 4; i++) {
            px(ctx, 23 - i, 10 + i, INK, 3, 2);
            px(ctx, 23 - i, 11 + i, '#ffd04a', 2, 1);
        }
        outlineDisc(ctx, 16, 20, 3, '#ffd04a');
        starOutlined(ctx, 6, 7, '#ffffff', 2);
    },
    hot_hand(ctx, w, h) {
        base(ctx, w, h, '#1a0d08', '#f5627f');
        for (let y = 8; y <= 34; y++) {
            const t = (y - 8) / 26;
            const half = Math.round(1 + Math.pow(t, 0.65) * 11);
            line(ctx, 16 - half, y, 16 + half, y, INK);
        }
        for (let y = 9; y <= 33; y++) {
            const t = (y - 9) / 24;
            const half = Math.max(0, Math.round(Math.pow(t, 0.65) * 10));
            if (half > 0)
                line(ctx, 16 - half, y, 16 + half, y, '#ff7a3d');
            if (half > 2 && y > 18)
                line(ctx, 16 - half + 2, y, 16 + half - 2, y, '#ffd04a');
            if (half > 3 && y > 26)
                line(ctx, 15, y, 17, y, '#fff4b0');
        }
        px(ctx, 9, 24, '#ff7a3d', 4, 2);
        px(ctx, 20, 21, '#ff7a3d', 3, 2);
        starOutlined(ctx, 6, 7, '#ffd04a', 2);
        px(ctx, 25, 9, '#ff9a55', 2, 2);
    },
    overcharge(ctx, w, h) {
        base(ctx, w, h, '#14121c', '#ffe066');
        outlineRect(ctx, 8, 11, 16, 23, '#c9c0ae');
        outlineRect(ctx, 13, 6, 6, 6, '#c9c0ae');
        rect(ctx, 10, 13, 12, 19, '#24222d');
        rect(ctx, 10, 13, 12, 1, '#7d8198');
        line(ctx, 18, 15, 12, 23, INK);
        line(ctx, 18, 15, 12, 23, '#ffe066');
        line(ctx, 12, 23, 17, 23, INK);
        line(ctx, 12, 23, 17, 23, '#fff4b0');
        line(ctx, 17, 23, 14, 30, INK);
        line(ctx, 17, 23, 14, 30, '#ffe066');
        starOutlined(ctx, 5, 8, '#ffe066', 2);
        starOutlined(ctx, 26, 30, '#ff9a55', 2);
    },
    straight_shooter(ctx, w, h) {
        base(ctx, w, h, '#101a14', '#58cf7f');
        for (let i = 0; i < 4; i++) {
            const x = 3 + i * 6;
            const y = 30 - i * 6;
            outlineRect(ctx, x, y, 8, 7, i % 2 ? '#2fa866' : '#1c8551');
            px(ctx, x + 2, y + 2, '#a4f5a8', 4, 1);
            blockDigit(ctx, i + 1, x + 2, y + 3, 1, INK);
        }
        starOutlined(ctx, 25, 7, '#ffffff', 2);
    },
    bookend(ctx, w, h) {
        base(ctx, w, h, '#161020', '#b98cff');
        outlineRect(ctx, 6, 8, 5, 24, '#c9b6ff');
        rect(ctx, 7, 9, 3, 22, '#161020');
        outlineRect(ctx, 21, 8, 5, 24, '#c9b6ff');
        rect(ctx, 22, 9, 3, 22, '#161020');
        outlineRect(ctx, 6, 8, 9, 4, '#c9b6ff');
        outlineRect(ctx, 17, 8, 9, 4, '#c9b6ff');
        outlineRect(ctx, 6, 28, 9, 4, '#c9b6ff');
        outlineRect(ctx, 17, 28, 9, 4, '#c9b6ff');
        outlineDisc(ctx, 16, 20, 5, '#ff9ae0');
        px(ctx, 15, 19, '#fff4b0', 2, 2);
        starOutlined(ctx, 16, 10, '#ffffff', 1);
    },
    storm_chaser(ctx, w, h) {
        base(ctx, w, h, '#100b1e', '#b98cff');
        disc(ctx, 10, 15, 6, INK);
        disc(ctx, 17, 12, 7, INK);
        disc(ctx, 24, 15, 6, INK);
        rect(ctx, 5, 15, 22, 7, INK);
        disc(ctx, 10, 15, 5, '#3c3f52');
        disc(ctx, 17, 12, 6, '#515469');
        disc(ctx, 24, 15, 5, '#3c3f52');
        rect(ctx, 6, 15, 19, 5, '#515469');
        px(ctx, 9, 13, '#8eeae8', 3, 2);
        px(ctx, 17, 11, '#d0d3df', 4, 2);
        line(ctx, 18, 21, 11, 30, INK);
        line(ctx, 18, 21, 11, 30, '#ffe066');
        line(ctx, 11, 30, 18, 30, INK);
        line(ctx, 11, 30, 18, 30, '#fff4b0');
        line(ctx, 18, 30, 13, 37, INK);
        line(ctx, 18, 30, 13, 37, '#ffe066');
        px(ctx, 6, 24, '#8eeae8', 1, 4);
        px(ctx, 25, 22, '#8eeae8', 1, 4);
        starOutlined(ctx, 5, 6, '#ffffff', 2);
    },
    slot_machine(ctx, w, h) {
        base(ctx, w, h, '#1b0d12', '#f5627f');
        outlineRect(ctx, 4, 7, 24, 28, '#c7791f');
        rect(ctx, 6, 9, 20, 24, '#8a4a0c');
        outlineRect(ctx, 7, 12, 18, 10, '#10081c');
        blockDigit(ctx, 7, 9, 15, 1, '#ffd04a');
        blockDigit(ctx, 7, 15, 15, 1, '#fff4b0');
        blockDigit(ctx, 7, 21, 15, 1, '#ffd04a');
        rect(ctx, 8, 25, 16, 2, '#5c0f24');
        px(ctx, 11, 29, '#ffd04a', 2, 2);
        px(ctx, 15, 29, '#fff4b0', 2, 2);
        px(ctx, 19, 29, '#ffd04a', 2, 2);
        outlineRect(ctx, 28, 12, 2, 10, '#c9c0ae');
        outlineDisc(ctx, 29, 10, 3, '#f5627f');
    },
    mutation_magnet(ctx, w, h) {
        base(ctx, w, h, '#11131f', '#8eeae8');
        // U magnet silhouette
        rect(ctx, 7, 8, 7, 18, INK);
        rect(ctx, 19, 8, 7, 18, INK);
        rect(ctx, 7, 24, 19, 7, INK);
        rect(ctx, 8, 9, 5, 15, '#f5627f');
        rect(ctx, 20, 9, 5, 15, '#58a0f7');
        rect(ctx, 8, 25, 17, 5, '#c9c0ae');
        rect(ctx, 8, 9, 5, 3, '#ffb3c0');
        rect(ctx, 20, 9, 5, 3, '#a8dcff');
        px(ctx, 10, 12, '#ffb3c0', 1, 8);
        px(ctx, 21, 12, '#a8dcff', 1, 8);
        starOutlined(ctx, 16, 5, '#ffffff', 2);
        starOutlined(ctx, 28, 11, '#ffd04a', 2);
        starOutlined(ctx, 3, 15, '#8eeae8', 2);
        px(ctx, 16, 15, '#e2bcff', 2, 2);
        px(ctx, 16, 19, '#ff9ae0', 2, 2);
    },
};

export function paintCardArt(ctx, w, h, id) {
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;
    const draw = ART[id];
    if (draw)
        draw(ctx, w, h);
    else {
        base(ctx, w, h, '#121018', '#515469');
        starOutlined(ctx, 16, 20, '#ffffff', 3);
    }
}

export function paintCardBack(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;
    base(ctx, w, h, '#120a1c', '#8a45d8');
    outlineRect(ctx, 6, 6, 20, 28, '#1c102a');
    // central diamond
    for (let y = 8; y <= 32; y++) {
        const t = 1 - Math.abs(y - 20) / 12;
        const half = Math.round(t * 9);
        line(ctx, 16 - half, y, 16 + half, y, INK);
        if (half > 1) {
            line(ctx, 16 - half + 1, y, 15, y, '#8a45d8');
            line(ctx, 16, y, 16 + half - 1, y, '#c9b6ff');
        }
    }
    outlineDisc(ctx, 16, 20, 5, '#ffd04a');
    disc(ctx, 16, 20, 3, '#1a1026');
    px(ctx, 16, 19, '#fff4b0', 1, 2);
    starOutlined(ctx, 5, 5, '#ff9ae0', 2);
    starOutlined(ctx, 27, 5, '#8eeae8', 2);
    starOutlined(ctx, 5, 35, '#8eeae8', 2);
    starOutlined(ctx, 27, 35, '#ff9ae0', 2);
}
