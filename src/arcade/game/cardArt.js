/**
 * Hand-plotted 28×36 pixel art for every merchant card and the card back.
 * Drawn with integer rectangles only, then scaled up by CSS with crisp pixels.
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

const digit = (ctx, n, x, y, scale, color) => {
    const map = DIGITS[n];
    for (let row = 0; row < map.length; row++) {
        for (let col = 0; col < map[row].length; col++) {
            if (map[row][col] === '1')
                px(ctx, x + col * scale, y + row * scale, color, scale, scale);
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

const base = (ctx, w, h, bg, edge, dither) => {
    rect(ctx, 0, 0, w, h, bg);
    if (dither) {
        for (let y = 2; y < h - 2; y += 2) {
            for (let x = (y >> 1) % 2 ? 2 : 3; x < w - 2; x += 3)
                px(ctx, x, y, dither);
        }
    }
    rect(ctx, 0, 0, w, 1, edge);
    rect(ctx, 0, h - 1, w, 1, edge);
    rect(ctx, 0, 0, 1, h, edge);
    rect(ctx, w - 1, 0, 1, h, edge);
    px(ctx, 0, 0, WHITE);
    px(ctx, w - 1, 0, WHITE);
    px(ctx, 0, h - 1, WHITE);
    px(ctx, w - 1, h - 1, WHITE);
};

const die = (ctx, x, y, size, pips, body, ink) => {
    rect(ctx, x, y, size, size, ink);
    rect(ctx, x + 1, y + 1, size - 2, size - 2, body);
    const mid = x + Math.floor(size / 2);
    const low = x + 3;
    const high = x + size - 4;
    const top = y + 3;
    const bottom = y + size - 4;
    const dots = {
        1: [[mid, mid + 0]],
        2: [[low, top], [high, bottom]],
        3: [[low, top], [mid, mid], [high, bottom]],
        4: [[low, top], [high, top], [low, bottom], [high, bottom]],
        5: [[low, top], [high, top], [mid, mid], [low, bottom], [high, bottom]],
        6: [[low, top], [high, top], [low, mid], [high, mid], [low, bottom], [high, bottom]],
    };
    for (const [dx, dy] of dots[pips] ?? dots[1])
        px(ctx, dx, dy, ink, 2, 2);
};

const coin = (ctx, x, y, color, edge) => {
    disc(ctx, x, y, 4, edge);
    disc(ctx, x, y, 3, color);
    px(ctx, x - 1, y - 1, '#fff4b0', 2, 1);
    px(ctx, x, y, edge, 1, 2);
};

/* ---------- the sixteen card illustrations ---------- */

const ART = {
    lucky_seven(ctx, w, h) {
        base(ctx, w, h, '#17120a', '#8a4a0c', '#241a0c');
        digit(ctx, 7, 8, 7, 4, '#c7791f');
        digit(ctx, 7, 8, 6, 4, '#ffd04a');
        digit(ctx, 7, 8, 6, 2, '#fff4b0');
        star(ctx, 4, 8, '#fff4b0');
        star(ctx, 23, 27, '#ffd04a');
        disc(ctx, 21, 8, 3, '#58cf7f');
        disc(ctx, 21, 8, 2, '#a4f5a8');
        px(ctx, 4, 27, '#58cf7f', 3, 1);
        px(ctx, 3, 28, '#a4f5a8', 2, 1);
    },
    odd_ball(ctx, w, h) {
        base(ctx, w, h, '#101820', '#2450b0', '#152430');
        die(ctx, 4, 7, 17, 1, '#f4ecd8', '#1a1026');
        die(ctx, 15, 18, 10, 3, '#a8dcff', '#1a1026');
        star(ctx, 23, 7, '#ffffff');
        star(ctx, 5, 27, '#8eeae8');
    },
    mirror_mirror(ctx, w, h) {
        base(ctx, w, h, '#0d1522', '#49bcd1', '#142435');
        // two mirrored gates
        for (let i = 0; i < 8; i++) {
            line(ctx, 7 - i, 28, 7 - i, 10 + i, '#58a0f7');
            line(ctx, 20 + i, 28, 20 + i, 10 + i, '#ff9ae0');
        }
        rect(ctx, 13, 6, 2, 26, '#ffffff');
        disc(ctx, 14, 18, 4, '#ffd04a');
        disc(ctx, 14, 18, 2, '#fff4b0');
        px(ctx, 2, 8, '#8eeae8');
        px(ctx, 25, 30, '#ff9ae0');
    },
    even_keel(ctx, w, h) {
        base(ctx, w, h, '#11170f', '#58cf7f', '#172418');
        rect(ctx, 13, 5, 2, 24, '#c9c0ae');
        rect(ctx, 5, 10, 18, 2, '#c9c0ae');
        line(ctx, 5, 12, 3, 20, '#a3a7bb');
        line(ctx, 22, 12, 24, 20, '#a3a7bb');
        rect(ctx, 1, 20, 9, 2, '#58cf7f');
        rect(ctx, 18, 20, 9, 2, '#58cf7f');
        digit(ctx, 2, 2, 23, 1, '#a4f5a8');
        digit(ctx, 8, 18, 23, 1, '#a4f5a8');
        rect(ctx, 11, 29, 6, 2, '#c9c0ae');
        star(ctx, 23, 6, '#ffffff');
    },
    second_chance(ctx, w, h) {
        base(ctx, w, h, '#171021', '#8a45d8', '#241733');
        rect(ctx, 7, 6, 14, 2, '#ffd04a');
        rect(ctx, 7, 28, 14, 2, '#ffd04a');
        for (let i = 0; i < 10; i++) {
            line(ctx, 8 + i, 8 + i, 19 - i, 8 + i, '#e2bcff');
            line(ctx, 8 + i, 28 - i, 19 - i, 28 - i, '#e2bcff');
        }
        px(ctx, 13, 18, '#fff4b0', 3, 2);
        px(ctx, 12, 20, '#ffd04a', 5, 2);
        line(ctx, 23, 12, 26, 18, '#ffd04a');
        line(ctx, 26, 18, 23, 22, '#ffd04a');
        px(ctx, 3, 7, '#ffffff');
        px(ctx, 24, 5, '#c9b6ff');
    },
    collector(ctx, w, h) {
        base(ctx, w, h, '#14100c', '#c7791f', '#22180f');
        rect(ctx, 3, 11, 22, 2, '#7a4a1f');
        rect(ctx, 3, 21, 22, 2, '#7a4a1f');
        for (let i = 0; i < 4; i++) {
            const x = 4 + i * 5;
            rect(ctx, x, 6, 4, 5, '#ffd04a');
            rect(ctx, x + 1, 7, 2, 3, '#8a4a0c');
            rect(ctx, x, 16, 4, 5, '#58a0f7');
            rect(ctx, x + 1, 17, 2, 3, '#16307f');
            rect(ctx, x, 26, 4, 4, '#f5627f');
            rect(ctx, x + 1, 27, 2, 2, '#a01845');
        }
        disc(ctx, 22, 26, 4, '#c9c0ae');
        disc(ctx, 22, 26, 3, '#14100c');
        px(ctx, 21, 24, '#ffffff', 2, 1);
        line(ctx, 24, 29, 26, 33, '#c9c0ae');
    },
    nudge_drip(ctx, w, h) {
        base(ctx, w, h, '#0c1620', '#58a0f7', '#122130');
        die(ctx, 12, 17, 13, 5, '#f4ecd8', '#1a1026');
        // pushing finger / arrow
        rect(ctx, 3, 12, 7, 3, '#c9c0ae');
        rect(ctx, 3, 9, 3, 3, '#c9c0ae');
        line(ctx, 6, 18, 10, 21, '#8eeae8');
        line(ctx, 6, 18, 10, 15, '#8eeae8');
        // droplets
        for (const [x, y] of [[20, 5], [24, 9], [6, 25], [23, 27]]) {
            px(ctx, x, y, '#8eeae8', 2, 3);
            px(ctx, x, y + 3, '#58a0f7');
        }
    },
    double_down(ctx, w, h) {
        base(ctx, w, h, '#1a1208', '#c7791f', '#26190a');
        for (let i = 0; i < 3; i++) {
            coin(ctx, 7, 24 - i * 5, '#ffd04a', '#8a4a0c');
            coin(ctx, 21, 24 - i * 5, '#ffd04a', '#8a4a0c');
        }
        line(ctx, 14, 12, 14, 25, '#58cf7f');
        line(ctx, 14, 12, 11, 16, '#58cf7f');
        line(ctx, 14, 12, 17, 16, '#58cf7f');
        line(ctx, 14, 17, 14, 7, '#f5627f');
        line(ctx, 14, 17, 11, 13, '#f5627f');
        line(ctx, 14, 17, 17, 13, '#f5627f');
        star(ctx, 4, 6, '#fff4b0');
        star(ctx, 24, 6, '#fff4b0');
    },
    weather_vane(ctx, w, h) {
        base(ctx, w, h, '#0d1b2c', '#8eeae8', '#14283d');
        line(ctx, 5, 12, 23, 12, '#c9c0ae');
        line(ctx, 23, 12, 18, 9, '#ffd04a');
        line(ctx, 23, 12, 18, 15, '#ffd04a');
        line(ctx, 14, 6, 14, 24, '#c9c0ae');
        line(ctx, 14, 24, 10, 20, '#8eeae8');
        line(ctx, 14, 24, 18, 20, '#8eeae8');
        disc(ctx, 14, 12, 3, '#ffd04a');
        disc(ctx, 14, 12, 2, '#fff4b0');
        // cloud
        disc(ctx, 8, 27, 3, '#d0d3df');
        disc(ctx, 12, 25, 4, '#d0d3df');
        disc(ctx, 17, 27, 3, '#d0d3df');
        rect(ctx, 6, 27, 14, 3, '#a3a7bb');
        px(ctx, 4, 6, '#ffffff');
        px(ctx, 24, 22, '#ffffff');
    },
    hot_hand(ctx, w, h) {
        base(ctx, w, h, '#1a0d08', '#f5627f', '#27130c');
        // card/hand silhouette
        rect(ctx, 8, 15, 12, 16, '#5c0f24');
        rect(ctx, 9, 16, 10, 14, '#f4ecd8');
        // flame
        px(ctx, 13, 5, '#ff9a55', 4, 3);
        px(ctx, 11, 8, '#c74e1f', 7, 6);
        px(ctx, 12, 8, '#ff7a3d', 5, 6);
        px(ctx, 13, 10, '#ffd04a', 3, 5);
        px(ctx, 14, 12, '#fff4b0', 1, 3);
        px(ctx, 10, 11, '#ff7a3d', 2, 2);
        px(ctx, 17, 9, '#ff7a3d', 2, 2);
        // embers
        px(ctx, 5, 6, '#ffd04a');
        px(ctx, 21, 4, '#ff9a55');
        px(ctx, 23, 12, '#fff4b0');
    },
    overcharge(ctx, w, h) {
        base(ctx, w, h, '#14121c', '#ffe066', '#211d2d');
        rect(ctx, 6, 10, 16, 17, '#c9c0ae');
        rect(ctx, 7, 11, 14, 15, '#24222d');
        rect(ctx, 10, 7, 8, 3, '#c9c0ae');
        rect(ctx, 10, 6, 3, 1, '#ffe066');
        // lightning
        line(ctx, 15, 12, 11, 19, '#ffe066');
        line(ctx, 11, 19, 15, 19, '#fff4b0');
        line(ctx, 15, 19, 12, 25, '#ffe066');
        // sparks
        star(ctx, 4, 7, '#ffe066');
        star(ctx, 24, 9, '#fff4b0');
        px(ctx, 4, 23, '#ff9a55');
        px(ctx, 25, 25, '#ff9a55');
    },
    straight_shooter(ctx, w, h) {
        base(ctx, w, h, '#101a14', '#58cf7f', '#16261c');
        for (let i = 0; i < 4; i++) {
            const x = 3 + i * 5;
            const y = 25 - i * 5;
            rect(ctx, x, y, 6, 5, i % 2 ? '#2fa866' : '#1c8551');
            rect(ctx, x, y, 6, 1, '#a4f5a8');
            digit(ctx, i + 1, x + 1, y + 1, 1, '#0f3d2a');
        }
        line(ctx, 5, 7, 21, 5, '#a4f5a8');
        line(ctx, 21, 5, 17, 3, '#a4f5a8');
        line(ctx, 21, 5, 18, 8, '#a4f5a8');
        star(ctx, 23, 12, '#ffffff');
    },
    bookend(ctx, w, h) {
        base(ctx, w, h, '#161020', '#b98cff', '#211735');
        rect(ctx, 5, 6, 2, 24, '#c9b6ff');
        rect(ctx, 21, 6, 2, 24, '#c9b6ff');
        rect(ctx, 5, 6, 4, 2, '#c9b6ff');
        rect(ctx, 19, 6, 4, 2, '#c9b6ff');
        rect(ctx, 5, 28, 4, 2, '#c9b6ff');
        rect(ctx, 19, 28, 4, 2, '#c9b6ff');
        digit(ctx, 4, 9, 14, 2, '#ff9ae0');
        digit(ctx, 4, 16, 14, 2, '#ff9ae0');
        for (let i = 0; i < 4; i++) {
            px(ctx, 13, 12 + i * 3, '#ffd04a', 2, 1);
            px(ctx, 13, 13 + i * 3, '#8a4a0c', 2, 1);
        }
        star(ctx, 14, 8, '#ffffff');
    },
    storm_chaser(ctx, w, h) {
        base(ctx, w, h, '#100b1e', '#b98cff', '#1a1230');
        disc(ctx, 8, 11, 4, '#3c3f52');
        disc(ctx, 13, 9, 5, '#515469');
        disc(ctx, 19, 11, 4, '#3c3f52');
        rect(ctx, 5, 11, 18, 4, '#515469');
        // eye
        disc(ctx, 14, 13, 2, '#ffe066');
        px(ctx, 14, 13, '#10081c', 1, 2);
        // bolt
        line(ctx, 15, 15, 10, 23, '#ffe066');
        line(ctx, 10, 23, 15, 23, '#fff4b0');
        line(ctx, 15, 23, 11, 31, '#ffe066');
        // rain
        px(ctx, 6, 20, '#8eeae8', 1, 3);
        px(ctx, 22, 19, '#8eeae8', 1, 3);
        px(ctx, 24, 25, '#8eeae8', 1, 2);
        star(ctx, 5, 5, '#ffffff');
    },
    slot_machine(ctx, w, h) {
        base(ctx, w, h, '#1b0d12', '#f5627f', '#2a141c');
        rect(ctx, 4, 8, 20, 20, '#8a4a0c');
        rect(ctx, 5, 9, 18, 18, '#c7791f');
        rect(ctx, 6, 11, 16, 7, '#10081c');
        for (let i = 0; i < 3; i++)
            digit(ctx, 7, 7 + i * 5, 12, 1, i === 1 ? '#fff4b0' : '#ffd04a');
        rect(ctx, 8, 21, 12, 2, '#5c0f24');
        rect(ctx, 23, 12, 2, 8, '#c9c0ae');
        disc(ctx, 24, 11, 2, '#f5627f');
        px(ctx, 10, 26, '#ffd04a');
        px(ctx, 14, 26, '#fff4b0');
        px(ctx, 18, 26, '#ffd04a');
    },
    mutation_magnet(ctx, w, h) {
        base(ctx, w, h, '#11131f', '#8eeae8', '#1a1f30');
        // U magnet
        rect(ctx, 7, 8, 5, 16, '#f5627f');
        rect(ctx, 16, 8, 5, 16, '#58a0f7');
        rect(ctx, 7, 22, 14, 4, '#c9c0ae');
        rect(ctx, 7, 8, 5, 3, '#ffb3c0');
        rect(ctx, 16, 8, 5, 3, '#a8dcff');
        rect(ctx, 9, 10, 1, 10, '#ffb3c0');
        rect(ctx, 18, 10, 1, 10, '#a8dcff');
        // pulled stars
        star(ctx, 14, 5, '#ffffff');
        star(ctx, 23, 8, '#ffd04a');
        star(ctx, 4, 10, '#8eeae8');
        px(ctx, 14, 12, '#e2bcff');
        px(ctx, 14, 15, '#ff9ae0');
        px(ctx, 23, 26, '#ffffff');
    },
};

export function paintCardArt(ctx, w, h, id) {
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;
    const draw = ART[id];
    if (draw)
        draw(ctx, w, h);
    else {
        base(ctx, w, h, '#121018', '#515469', '#1c1924');
        star(ctx, Math.floor(w / 2), Math.floor(h / 2), '#ffffff');
    }
}

export function paintCardBack(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;
    base(ctx, w, h, '#120a1c', '#8a45d8', '#1c102a');
    // inner frame
    rect(ctx, 3, 3, w - 6, 1, '#c9b6ff');
    rect(ctx, 3, h - 4, w - 6, 1, '#c9b6ff');
    rect(ctx, 3, 3, 1, h - 6, '#c9b6ff');
    rect(ctx, w - 4, 3, 1, h - 6, '#c9b6ff');
    // central eye / diamond
    for (let i = 0; i < 6; i++) {
        line(ctx, 14 - i, 18, 14, 18 - i, '#8a45d8');
        line(ctx, 14 + i, 18, 14, 18 - i, '#8a45d8');
        line(ctx, 14 - i, 18, 14, 18 + i, '#8a45d8');
        line(ctx, 14 + i, 18, 14, 18 + i, '#8a45d8');
    }
    disc(ctx, 14, 18, 4, '#ffd04a');
    disc(ctx, 14, 18, 2, '#1a1026');
    px(ctx, 14, 17, '#fff4b0');
    star(ctx, 5, 7, '#ff9ae0');
    star(ctx, 23, 7, '#8eeae8');
    star(ctx, 5, 30, '#8eeae8');
    star(ctx, 23, 30, '#ff9ae0');
    // corner clasps
    px(ctx, 2, 2, '#ffd04a', 3, 2);
    px(ctx, w - 5, 2, '#ffd04a', 3, 2);
    px(ctx, 2, h - 4, '#ffd04a', 3, 2);
    px(ctx, w - 5, h - 4, '#ffd04a', 3, 2);
}
