/**
 * Pixel weather layer.
 *
 * A tiny low-resolution canvas stretched over the stage. Every sky is drawn
 * from a handful of integer-pixel particles, so it stays in the same visual
 * language as the wall, tiles and digit rain in fx.js. The canvas sits above
 * the wall and below the play field; CSS adds the colour grade on top.
 */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rand = (a, b) => a + Math.random() * (b - a);
const hash2 = (a, b) => {
    let h = Math.imul(a, 374761393) + Math.imul(b, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
};
const PAINT = {
    clear: 'paintClear',
    rain: 'paintRain',
    storm: 'paintStorm',
    snow: 'paintSnow',
    fog: 'paintFog',
    aurora: 'paintAurora',
    sand: 'paintSand',
    hail: 'paintHail',
    tornado: 'paintTornado',
    meteor: 'paintMeteor',
    prism: 'paintPrism',
    volcano: 'paintVolcano',
    solar: 'paintSolar',
    bloodmoon: 'paintBloodmoon',
    supernova: 'paintSupernova',
};

export class WeatherFx {
    kind = 'clear';
    accent = '#ffd04a';
    accent2 = '#ff9a55';
    w = 0;
    h = 0;
    t = 0;
    last = 0;
    raf = 0;
    fade = 1;
    reduced = false;
    drops = [];
    flakes = [];
    motes = [];
    bands = [];
    wisps = [];
    stars = [];
    ribbons = [];
    shooting = [];
    streaks = [];
    swirls = [];
    heat = [];
    splashes = [];
    hail = [];
    funnel = [];
    tornado = null;
    meteors = [];
    meteorTimer = 1;
    cinders = [];
    smoke = [];
    eruptTimer = 2;
    rays = [];
    solarPulse = 0;
    moons = [];
    shocks = [];
    burstTimer = 1;
    core = 0;
    bolt = null;
    boltTimer = 2;
    flash = 0;
    shootTimer = 4;

    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    /* ---------- lifecycle ---------- */

    start() {
        if (!this.ctx)
            return;
        cancelAnimationFrame(this.raf);
        this.last = 0;
        this.raf = requestAnimationFrame(this.frame);
    }

    stop() {
        cancelAnimationFrame(this.raf);
    }

    resize(cssW, cssH, scale = 4) {
        const w = Math.max(8, Math.ceil(cssW / scale));
        const h = Math.max(8, Math.ceil(cssH / scale));
        if (w === this.w && h === this.h)
            return;
        this.w = w;
        this.h = h;
        this.canvas.width = w;
        this.canvas.height = h;
        this.canvas.style.imageRendering = 'pixelated';
        if (this.ctx)
            this.ctx.imageSmoothingEnabled = false;
        this.reset();
    }

    setWeather(kind, weather) {
        if (weather) {
            this.accent = weather.accent;
            this.accent2 = weather.accent2;
        }
        if (kind === this.kind)
            return;
        this.kind = kind;
        this.fade = 0;
        this.reset();
    }

    reset() {
        this.drops = [];
        this.flakes = [];
        this.motes = [];
        this.bands = [];
        this.wisps = [];
        this.stars = [];
        this.ribbons = [];
        this.shooting = [];
        this.streaks = [];
        this.swirls = [];
        this.heat = [];
        this.splashes = [];
        this.hail = [];
        this.funnel = [];
        this.tornado = null;
        this.meteors = [];
        this.meteorTimer = rand(0.4, 1.4);
        this.cinders = [];
        this.smoke = [];
        this.eruptTimer = rand(1.6, 4);
        this.rays = [];
        this.solarPulse = 0;
        this.moons = [];
        this.shocks = [];
        this.burstTimer = rand(0.8, 1.8);
        this.core = 0;
        this.bolt = null;
        this.flash = 0;
        this.boltTimer = rand(1.4, 4);
        this.shootTimer = rand(3, 7);
        if (!this.w || !this.h)
            return;
        const area = this.w * this.h;
        const density = (n, min, max) => Math.round(clamp((n * area) / 70000, min, max) * (this.reduced ? 0.3 : 1));
        switch (this.kind) {
            case 'rain':
                this.initRain(density(120, 60, 260), 0.18);
                break;
            case 'storm':
                this.initRain(density(160, 80, 340), 0.34);
                break;
            case 'snow':
                this.initSnow(density(120, 70, 280));
                break;
            case 'fog':
                this.initFog();
                break;
            case 'aurora':
                this.initAurora(density(90, 50, 240));
                break;
            case 'sand':
                this.initSand(density(90, 50, 240));
                break;
            case 'hail':
                this.initHail(density(110, 60, 260));
                break;
            case 'tornado':
                this.initTornado(density(90, 50, 230));
                break;
            case 'meteor':
                this.initMeteor(density(70, 40, 180));
                break;
            case 'prism':
                this.initPrism(density(80, 45, 210));
                break;
            case 'volcano':
                this.initVolcano(density(90, 50, 230));
                break;
            case 'solar':
                this.initSolar(density(70, 40, 180));
                break;
            case 'bloodmoon':
                this.initBloodmoon(density(70, 40, 190));
                break;
            case 'supernova':
                this.initSupernova(density(100, 55, 250));
                break;
            case 'clear':
            default:
                this.initClear(density(40, 20, 110));
                break;
        }
    }

    initClear(n) {
        for (let i = 0; i < n; i++) {
            this.motes.push({
                x: Math.random() * this.w,
                y: Math.random() * this.h,
                vx: rand(-3, 3),
                vy: rand(3, 10),
                r: Math.random() < 0.22 ? 2 : 1,
                a: rand(0.16, 0.5),
                s: rand(0.6, 2.2),
                p: rand(0, TAU),
                c: Math.random() < 0.45 ? '#fff4b0' : '#ffd04a',
            });
        }
    }

    initRain(n, wind) {
        for (let i = 0; i < n; i++)
            this.drops.push(this.newDrop(wind));
    }

    newDrop(wind) {
        const speed = rand(90, 190);
        return {
            x: rand(-20, this.w + 20),
            y: rand(-this.h, this.h),
            len: rand(3, 8) | 0,
            v: speed,
            wind,
            a: rand(0.35, 0.9),
        };
    }

    initSnow(n) {
        for (let i = 0; i < n; i++) {
            this.flakes.push({
                x: Math.random() * this.w,
                y: Math.random() * this.h,
                v: rand(6, 20),
                r: Math.random() < 0.18 ? 2 : 1,
                sw: rand(2, 8),
                s: rand(0.4, 1.4),
                p: rand(0, TAU),
                a: rand(0.35, 0.95),
                c: Math.random() < 0.3 ? '#bff6ff' : '#ffffff',
            });
        }
    }

    initFog() {
        const bands = this.reduced ? 4 : 8;
        for (let i = 0; i < bands; i++) {
            this.bands.push({
                y: (i + 0.5) * (this.h / bands) + rand(-8, 8),
                h: rand(3, 8) | 0,
                amp: rand(2, 7),
                f: rand(0.006, 0.016),
                s: rand(1.4, 3.4),
                p: rand(0, TAU),
                a: rand(0.025, 0.06),
                c: i % 2 ? '#c9cbd6' : '#a3a7bb',
            });
        }
        const wisps = this.reduced ? 9 : 24;
        for (let i = 0; i < wisps; i++) {
            this.wisps.push({
                x: Math.random() * this.w,
                y: Math.random() * this.h,
                v: rand(2, 8),
                w: rand(4, 14) | 0,
                h: Math.random() < 0.35 ? 2 : 1,
                a: rand(0.04, 0.13),
                p: rand(0, TAU),
            });
        }
    }

    initAurora(n) {
        for (let i = 0; i < n; i++) {
            this.stars.push({
                x: Math.random() * this.w,
                y: Math.random() * this.h * 0.72,
                s: rand(0.5, 2),
                p: rand(0, TAU),
                a: rand(0.25, 0.9),
                r: Math.random() < 0.14 ? 2 : 1,
                c: Math.random() < 0.25 ? '#c9b6ff' : '#ffffff',
            });
        }
        const ribbons = this.reduced ? 2 : 3;
        for (let i = 0; i < ribbons; i++) {
            this.ribbons.push({
                y: rand(0.16, 0.42),
                h: rand(2, 5) | 0,
                f: rand(0.008, 0.02),
                f2: rand(0.02, 0.05),
                amp: rand(6, this.h * 0.16),
                amp2: rand(3, 10),
                sp: rand(0.5, 1.6) * (i % 2 ? -1 : 1),
                p: rand(0, TAU),
                a: rand(0.16, 0.34),
            });
        }
    }

    initSand(n) {
        for (let i = 0; i < n; i++) {
            this.streaks.push({
                x: Math.random() * this.w,
                y: Math.random() * this.h,
                v: rand(45, 130),
                len: rand(3, 12) | 0,
                a: rand(0.18, 0.6),
                s: rand(0.6, 2),
                p: rand(0, TAU),
                c: Math.random() < 0.4 ? '#ffd04a' : '#ff9a55',
            });
        }
        const swirls = this.reduced ? 7 : 22;
        for (let i = 0; i < swirls; i++) {
            this.swirls.push({
                cx: rand(0.15, 0.85),
                cy: rand(0.2, 0.85),
                r: rand(0.02, 0.12),
                a: rand(0, TAU),
                sp: rand(1.4, 4.2) * (Math.random() < 0.5 ? -1 : 1),
                s: Math.random() < 0.5 ? 2 : 1,
                al: rand(0.25, 0.7),
            });
        }
        for (let i = 0; i < 3; i++) {
            this.heat.push({ y: rand(0.35, 0.9), amp: rand(1, 4), sp: rand(0.8, 2), p: rand(0, TAU) });
        }
    }

    initHail(n) {
        for (let i = 0; i < n; i++) {
            this.hail.push({
                x: Math.random() * this.w,
                y: rand(-this.h, this.h),
                v: rand(130, 290),
                sw: rand(-14, 14),
                r: Math.random() < 0.26 ? 2 : 1,
                a: rand(0.4, 0.95),
                c: Math.random() < 0.35 ? '#ffffff' : '#bfeaff',
            });
        }
        this.initRain(Math.max(14, Math.round(n * 0.32)), 0.2);
    }

    initTornado(n) {
        this.tornado = {
            cx: rand(this.w * 0.32, this.w * 0.68),
            sway: rand(this.w * 0.03, this.w * 0.08),
            sp: rand(0.25, 0.6),
            p: rand(0, TAU),
        };
        const colors = ['#3c3f52', '#515469', '#7d8198', '#8a45d8', '#c9c0ae'];
        for (let i = 0; i < n; i++) {
            this.funnel.push({
                u: Math.random(),
                a: rand(0, TAU),
                sp: rand(2.6, 7.5),
                s: Math.random() < 0.22 ? 2 : 1,
                al: rand(0.2, 0.7),
                c: colors[(Math.random() * colors.length) | 0],
            });
        }
    }

    initMeteor(n) {
        for (let i = 0; i < n; i++) {
            this.stars.push({
                x: Math.random() * this.w,
                y: rand(0, this.h * 0.8),
                s: rand(0.4, 1.7),
                p: rand(0, TAU),
                a: rand(0.2, 0.8),
                r: Math.random() < 0.13 ? 2 : 1,
                c: Math.random() < 0.3 ? '#ffd04a' : '#ffffff',
            });
        }
    }

    initPrism(n) {
        const cols = ['#ff5fd2', '#ff9a55', '#ffd04a', '#58cf7f', '#49bcd1', '#58a0f7', '#b98cff'];
        for (let i = 0; i < 7; i++) {
            this.ribbons.push({
                off: (i / 7) * (this.w + this.h),
                c: cols[i],
                sp: rand(6, 15) * (i % 2 ? 1 : 0.8),
                f: rand(0.01, 0.03),
                p: rand(0, TAU),
            });
        }
        for (let i = 0; i < n; i++) {
            this.stars.push({
                x: Math.random() * this.w,
                y: Math.random() * this.h,
                s: rand(0.5, 2.2),
                p: rand(0, TAU),
                a: rand(0.3, 0.95),
                r: Math.random() < 0.2 ? 2 : 1,
                c: cols[(Math.random() * cols.length) | 0],
            });
        }
    }

    initVolcano(n) {
        const colors = ['#ff5a2a', '#ff7a3d', '#ffd04a', '#c74e1f', '#8a4a0c'];
        for (let i = 0; i < n; i++) {
            this.cinders.push({
                x: Math.random() * this.w,
                y: Math.random() * this.h,
                v: rand(10, 42),
                sw: rand(2, 11),
                s: Math.random() < 0.18 ? 2 : 1,
                p: rand(0, TAU),
                a: rand(0.25, 0.85),
                c: colors[(Math.random() * colors.length) | 0],
            });
        }
        for (let i = 0; i < (this.reduced ? 3 : 7); i++) {
            this.smoke.push({
                x: Math.random() * this.w,
                y: rand(0, this.h * 0.55),
                v: rand(5, 17),
                w: rand(8, 26) | 0,
                h: rand(1, 3),
                a: rand(0.05, 0.16),
                p: rand(0, TAU),
            });
        }
    }

    initSolar(n) {
        for (let i = 0; i < 18; i++) {
            this.rays.push({
                a: (i / 18) * TAU,
                sp: rand(0.08, 0.32) * (i % 2 ? 1 : -1),
                len: rand(0.06, 0.22),
                w: Math.random() < 0.3 ? 2 : 1,
                p: rand(0, TAU),
            });
        }
        for (let i = 0; i < n; i++) {
            this.streaks.push({
                x: Math.random() * this.w,
                y: Math.random() * this.h,
                v: rand(30, 90),
                len: rand(3, 9) | 0,
                a: rand(0.15, 0.55),
                s: rand(0.6, 1.8),
                p: rand(0, TAU),
                c: Math.random() < 0.5 ? '#ffe066' : '#ff9a55',
            });
        }
    }

    initBloodmoon(n) {
        this.moons.push({
            x: this.w * 0.22,
            y: this.h * 0.24,
            r: Math.max(7, Math.min(this.w, this.h) * 0.14),
            p: rand(0, TAU),
        });
        for (let i = 0; i < n; i++) {
            this.stars.push({
                x: Math.random() * this.w,
                y: rand(0, this.h * 0.72),
                s: rand(0.4, 1.8),
                p: rand(0, TAU),
                a: rand(0.15, 0.7),
                r: 1,
                c: Math.random() < 0.3 ? '#ffb3c0' : '#ff3355',
            });
        }
        for (let i = 0; i < (this.reduced ? 3 : 6); i++) {
            this.bands.push({
                y: rand(this.h * 0.45, this.h * 1.05),
                h: rand(3, 9) | 0,
                amp: rand(2, 8),
                f: rand(0.006, 0.018),
                s: rand(1.2, 3.2),
                p: rand(0, TAU),
                a: rand(0.04, 0.1),
                c: i % 2 ? '#5c0f24' : '#a01845',
            });
        }
    }

    initSupernova(n) {
        for (let i = 0; i < n; i++) {
            this.stars.push({
                x: Math.random() * this.w,
                y: Math.random() * this.h,
                s: rand(0.5, 2.4),
                p: rand(0, TAU),
                a: rand(0.25, 1),
                r: Math.random() < 0.24 ? 2 : 1,
                c: Math.random() < 0.25 ? '#ff9ae0' : Math.random() < 0.5 ? '#ffd04a' : '#ffffff',
            });
        }
    }

    /* ---------- frame ---------- */

    frame = (now) => {
        this.raf = requestAnimationFrame(this.frame);
        if (!this.ctx || !this.w || !this.h)
            return;
        if (!this.last)
            this.last = now - 33;
        const elapsed = now - this.last;
        if (elapsed < 30)
            return;
        this.last = now;
        const dt = Math.min(0.07, elapsed / 1000);
        this.t += dt;
        this.fade = Math.min(1, this.fade + dt * 2.2);
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.w, this.h);
        this[PAINT[this.kind] ?? 'paintClear'](dt);
        if (this.fade < 1) {
            ctx.globalAlpha = (1 - this.fade) * 0.12;
            ctx.fillStyle = this.accent2;
            ctx.fillRect(0, 0, this.w, this.h);
        }
        ctx.globalAlpha = 1;
    };

    /* ---------- skies ---------- */

    paintClear(dt) {
        const { ctx, w, h, t } = this;
        const A = this.fade;
        const ox = w * 0.86;
        const oy = -h * 0.08;
        const reach = Math.max(w, h);
        const sunR = Math.max(10, Math.min(w, h) * 0.24);
        this.pixelDisc(ox, oy, sunR * 1.3, '#ff9a55', A * 0.12);
        this.pixelDisc(ox, oy, sunR, '#ffd04a', A * 0.32);
        this.pixelDisc(ox, oy, sunR * 0.72, '#fff4b0', A * 0.46);
        ctx.fillStyle = '#ffd98a';
        for (let i = 0; i < 9; i++) {
            const a = Math.PI * 0.34 + (i / 8) * Math.PI * 0.74;
            for (let r = 14; r < reach; r += 7) {
                const x = ox + Math.cos(a) * r;
                const y = oy + Math.sin(a) * r;
                if (x < -2 || x > w + 2 || y < -2 || y > h + 2)
                    continue;
                ctx.globalAlpha = A * (0.035 + 0.045 * (0.5 + 0.5 * Math.sin(r * 0.09 - t * 0.7 + i)));
                ctx.fillRect(x | 0, y | 0, 2, 2);
            }
        }
        for (const m of this.motes) {
            m.y -= m.vy * dt;
            m.x += Math.sin(t * m.s + m.p) * 0.25 + m.vx * dt;
            if (m.y < -3) {
                m.y = h + 2;
                m.x = Math.random() * w;
            }
            if (m.x < -3)
                m.x = w + 2;
            else if (m.x > w + 3)
                m.x = -2;
            ctx.globalAlpha = A * m.a * (0.5 + 0.5 * Math.sin(t * m.s * 1.4 + m.p));
            ctx.fillStyle = m.c;
            ctx.fillRect(m.x | 0, m.y | 0, m.r, m.r);
        }
    }

    paintRain(dt, hard = false) {
        const { ctx, w, h, t } = this;
        const A = this.fade;
        // A low band of cloud texture above the rain.
        for (let x = 0; x < w; x += 8) {
            const hgt = 3 + (hash2(x, 41) % 5);
            ctx.globalAlpha = A * (hard ? 0.1 : 0.055);
            ctx.fillStyle = hard ? '#1a0f2e' : '#24406a';
            ctx.fillRect(x, 0, 9, hgt);
        }
        const color = hard ? '#d2c4ff' : '#9fd4ff';
        ctx.fillStyle = color;
        for (const d of this.drops) {
            d.y += d.v * dt;
            d.x += d.wind * d.v * dt;
            if (d.y > h + 4 || d.x > w + 8 || d.x < -20) {
                Object.assign(d, this.newDrop(d.wind));
                d.y = -rand(4, 40);
                if (Math.random() < 0.14 && this.splashes.length < 40)
                    this.splashes.push({ x: clamp(d.x, 0, w), y: h - rand(1, 5), life: 0.22, max: 0.22 });
            }
            ctx.globalAlpha = A * d.a;
            for (let k = 0; k < d.len; k += 3)
                ctx.fillRect((d.x - k * d.wind) | 0, (d.y - k) | 0, 1, 2);
        }
        for (let i = this.splashes.length - 1; i >= 0; i--) {
            const s = this.splashes[i];
            s.life -= dt;
            if (s.life <= 0) {
                this.splashes.splice(i, 1);
                continue;
            }
            const e = 1 - s.life / s.max;
            ctx.globalAlpha = A * (1 - e) * 0.8;
            ctx.fillRect((s.x - e * 3) | 0, s.y | 0, 1 + Math.round(e * 5), 1);
        }
        // Shallow puddle light along the bottom edge.
        ctx.globalAlpha = A * 0.1;
        ctx.fillStyle = hard ? '#b98cff' : '#58a0f7';
        for (let x = 0; x < w; x += 4) {
            const wob = Math.round(Math.sin(x * 0.07 + t * 0.8) * 1);
            ctx.fillRect(x, h - 2 + wob, 3, 1);
        }
        ctx.globalAlpha = 1;
    }

    paintStorm(dt) {
        const { ctx, w, h, reduced } = this;
        const A = this.fade;
        // Billowing pixel clouds stacked across the top.
        for (let i = 0; i < 14; i++) {
            const cx = (i / 13) * w + (hash2(i, 7) % 12) - 6;
            const cy = 4 + (hash2(i, 9) % Math.max(6, h * 0.16));
            const r = 5 + (hash2(i, 11) % 8);
            for (let y = -r; y <= r; y += 2) {
                const half = Math.sqrt(Math.max(0, r * r - y * y));
                ctx.globalAlpha = A * (0.06 + 0.035 * (1 - Math.abs(y) / r));
                ctx.fillStyle = i % 3 ? '#140b26' : '#241638';
                ctx.fillRect((cx - half) | 0, (cy + y) | 0, Math.max(2, (half * 2) | 0), 2);
            }
        }
        for (let y = 0; y < h * 0.16; y += 4) {
            ctx.globalAlpha = A * 0.05 * (1 - y / (h * 0.16));
            ctx.fillStyle = '#10081c';
            ctx.fillRect(0, y, w, 4);
        }
        this.paintRain(dt, true);
        if (!reduced) {
            this.boltTimer -= dt;
            if (this.boltTimer <= 0) {
                this.bolt = this.makeBolt();
                this.flash = 1;
                this.boltTimer = rand(3.2, 7.5);
            }
            if (this.bolt) {
                this.bolt.life -= dt;
                if (this.bolt.life <= 0) {
                    this.bolt = null;
                }
                else if (!(this.bolt.life < this.bolt.max * 0.3 && (this.t * 24) % 2 < 1)) {
                    this.paintBolt(this.bolt);
                }
            }
            if (this.flash > 0) {
                ctx.globalAlpha = A * this.flash * 0.18;
                ctx.fillStyle = '#e6dcff';
                ctx.fillRect(0, 0, w, h);
                this.flash = Math.max(0, this.flash - dt * 3.6);
            }
        }
    }

    makeBolt() {
        const { w, h } = this;
        const x = rand(w * 0.14, w * 0.86);
        const y1 = rand(h * 0.42, h * 0.82);
        const pts = [];
        let px = x;
        for (let i = 0; i <= 9; i++) {
            const u = i / 9;
            if (i)
                px += rand(-1, 1) * Math.max(1, w * 0.035);
            pts.push([px, -2 + (y1 + 2) * u]);
        }
        const branches = [];
        for (let i = 2; i < pts.length - 1; i++) {
            if (Math.random() > 0.38)
                continue;
            const [bx, by] = pts[i];
            const dir = Math.random() < 0.5 ? -1 : 1;
            const branch = [[bx, by]];
            let x2 = bx;
            let y2 = by;
            for (let k = 0; k < 4; k++) {
                x2 += dir * rand(1, 3);
                y2 += rand(1, 3);
                branch.push([x2, y2]);
            }
            branches.push(branch);
        }
        return { pts, branches, life: 0.2, max: 0.2 };
    }

    paintBolt(bolt) {
        const { ctx } = this;
        const passes = [
            [this.accent, 3],
            ['#ffffff', 1],
        ];
        ctx.globalAlpha = this.fade * (0.55 + Math.random() * 0.45);
        for (const [color, thick] of passes) {
            ctx.fillStyle = color;
            for (let i = 0; i + 1 < bolt.pts.length; i++) {
                const [ax, ay] = bolt.pts[i];
                const [bx, by] = bolt.pts[i + 1];
                const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
                for (let k = 0; k <= steps; k++) {
                    const x = ax + ((bx - ax) * k) / steps;
                    const y = ay + ((by - ay) * k) / steps;
                    ctx.fillRect((x - thick / 2) | 0, (y - thick / 2) | 0, thick, thick);
                }
            }
        }
        if (bolt.branches) {
            ctx.globalAlpha = this.fade * 0.55;
            ctx.fillStyle = this.accent;
            for (const branch of bolt.branches) {
                for (let i = 0; i + 1 < branch.length; i++) {
                    const [ax, ay] = branch[i];
                    const [bx, by] = branch[i + 1];
                    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
                    for (let k = 0; k <= steps; k++)
                        ctx.fillRect((ax + ((bx - ax) * k) / steps) | 0, (ay + ((by - ay) * k) / steps) | 0, 1, 1);
                }
            }
        }
        ctx.globalAlpha = 1;
    }

    paintSnow(dt) {
        const { ctx, w, h, t } = this;
        const A = this.fade;
        for (const f of this.flakes) {
            f.y += f.v * dt;
            f.x += Math.sin(t * f.s + f.p) * f.sw * dt + 2 * dt;
            if (f.y > h + 2) {
                f.y = -2;
                f.x = Math.random() * w;
            }
            if (f.x > w + 2)
                f.x = -2;
            else if (f.x < -2)
                f.x = w + 2;
            ctx.globalAlpha = A * f.a * (0.72 + 0.28 * Math.sin(t * f.s * 2 + f.p));
            ctx.fillStyle = f.c;
            const x = f.x | 0;
            const y = f.y | 0;
            ctx.fillRect(x, y, 1, 1);
            if (f.r > 1) {
                ctx.fillRect(x - 1, y, 1, 1);
                ctx.fillRect(x + 1, y, 1, 1);
                ctx.fillRect(x, y - 1, 1, 1);
                ctx.fillRect(x, y + 1, 1, 1);
            }
        }
        // Snow piling along the bottom of the glass.
        for (let x = 0; x < w; x += 2) {
            const depth = 1 + (hash2(x, 77) % 4);
            ctx.globalAlpha = A * 0.2;
            ctx.fillStyle = '#e8faff';
            ctx.fillRect(x, h - depth, 2, depth);
            ctx.globalAlpha = A * 0.4;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(x, h - depth, 2, 1);
        }
        ctx.globalAlpha = 1;
    }

    paintFog(dt) {
        const { ctx, w, t } = this;
        const A = this.fade;
        for (const b of this.bands) {
            for (let x = -16; x < w + 16; x += 8) {
                const yy = b.y + Math.sin((x + t * b.s * 10) * b.f + b.p) * b.amp;
                const jitter = (hash2(x, b.y | 0) % 3) - 1;
                ctx.globalAlpha = A * b.a * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(x * 0.03 + t * b.s + b.p)));
                ctx.fillStyle = b.c;
                ctx.fillRect(x | 0, (yy + jitter) | 0, 8, Math.max(2, b.h + (hash2(x, 7) % 3) - 1));
            }
        }
        ctx.fillStyle = '#d0d3df';
        for (const s of this.wisps) {
            s.x += s.v * dt;
            if (s.x > w + 12)
                s.x = -12;
            ctx.globalAlpha = A * s.a * (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 0.6 + s.p)));
            ctx.fillRect(s.x | 0, (s.y + Math.sin(t * 0.4 + s.p) * 3) | 0, s.w, s.h);
        }
        ctx.globalAlpha = 1;
    }

    paintAurora(dt) {
        const { ctx, w, h, t } = this;
        const A = this.fade;
        for (const s of this.stars) {
            ctx.globalAlpha = A * s.a * (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * s.s + s.p)));
            ctx.fillStyle = s.c;
            ctx.fillRect(s.x | 0, s.y | 0, s.r, s.r);
        }
        const cols = ['#8eeae8', '#ff9ae0', '#b98cff', '#58cf7f'];
        for (const r of this.ribbons) {
            for (let x = 0; x < w; x += 2) {
                const y = r.y * h + Math.sin(x * r.f + t * r.sp + r.p) * r.amp + Math.sin(x * r.f2 - t * r.sp * 0.7 + r.p * 2) * r.amp2;
                if (y < -8 || y > h + 8)
                    continue;
                ctx.globalAlpha = A * r.a * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(x * 0.02 + t * 0.8 + r.p)));
                ctx.fillStyle = cols[(Math.floor(x * 0.03 + t * 0.4 + r.p * 3) % cols.length + cols.length) % cols.length];
                ctx.fillRect(x, y | 0, 2, r.h);
            }
        }
        // Hanging light curtains below the ribbons.
        const curtainCols = ['#8eeae8', '#58cf7f', '#ff9ae0', '#b98cff'];
        for (let x = 0; x < w; x += 2) {
            const base = h * 0.18 + Math.sin(x * 0.02 + t * 0.5) * h * 0.05 + Math.sin(x * 0.05 - t * 0.3) * 6;
            const len = 8 + Math.sin(x * 0.07 + t * 0.8) * 5 + (hash2(x, 7) % 6);
            for (let y = 0; y < len; y += 2) {
                ctx.globalAlpha = A * (0.055 + 0.12 * (1 - y / len));
                const ci = (Math.floor(x * 0.02 + y * 0.05 + t * 0.3) % curtainCols.length + curtainCols.length) % curtainCols.length;
                ctx.fillStyle = curtainCols[ci];
                ctx.fillRect(x, (base + y) | 0, 2, 2);
            }
        }
        this.shootTimer -= dt;
        if (this.shootTimer <= 0 && !this.reduced) {
            this.shootTimer = rand(4.5, 9);
            this.shooting.push({
                x: rand(w * 0.1, w * 0.9),
                y: rand(0, h * 0.35),
                vx: rand(-90, -45),
                vy: rand(35, 70),
                life: 0.7,
                max: 0.7,
            });
        }
        for (let i = this.shooting.length - 1; i >= 0; i--) {
            const s = this.shooting[i];
            s.life -= dt;
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            if (s.life <= 0) {
                this.shooting.splice(i, 1);
                continue;
            }
            const e = s.life / s.max;
            ctx.globalAlpha = A * e;
            ctx.fillStyle = '#ffffff';
            for (let k = 0; k < 7; k++)
                ctx.fillRect((s.x - s.vx * 0.012 * k) | 0, (s.y - s.vy * 0.012 * k) | 0, k < 2 ? 2 : 1, 1);
        }
        ctx.globalAlpha = 1;
    }

    paintSand(dt) {
        const { ctx, w, h, t } = this;
        const A = this.fade;
        ctx.globalAlpha = A * 0.05;
        ctx.fillStyle = this.accent;
        ctx.fillRect(0, 0, w, h * 0.5);
        for (const s of this.streaks) {
            s.x += s.v * dt;
            s.y += Math.sin(t * s.s + s.p) * 0.17;
            if (s.x > w + 14) {
                s.x = -14;
                s.y = Math.random() * h;
            }
            ctx.globalAlpha = A * s.a;
            ctx.fillStyle = s.c;
            ctx.fillRect(s.x | 0, s.y | 0, s.len, 1);
        }
        for (const p of this.swirls) {
            const a = p.a + t * p.sp;
            const x = p.cx * w + Math.cos(a) * p.r * w;
            const y = p.cy * h + Math.sin(a) * p.r * h * 0.5;
            ctx.globalAlpha = A * p.al * (0.5 + 0.5 * Math.sin(a * 2));
            ctx.fillStyle = Math.sin(a) > 0 ? '#ffd04a' : '#ff9a55';
            ctx.fillRect(x | 0, y | 0, p.s, p.s);
        }
        ctx.fillStyle = '#ffb35c';
        for (const b of this.heat) {
            for (let x = 0; x < w; x += 6) {
                const y = b.y * h + Math.sin(x * 0.05 + t * b.sp + b.p) * b.amp;
                ctx.globalAlpha = A * 0.08;
                ctx.fillRect(x, y | 0, 6, 1);
            }
        }
        // Dark dune ridge with a lit crest.
        for (let x = 0; x < w; x++) {
            const y = h - 3 - Math.round(Math.sin(x * 0.03 + 1.2) * 4 + Math.sin(x * 0.012) * 3);
            ctx.globalAlpha = A * 0.18;
            ctx.fillStyle = '#3a1c08';
            ctx.fillRect(x, y, 1, h - y);
            ctx.globalAlpha = A * 0.42;
            ctx.fillStyle = '#c7791f';
            ctx.fillRect(x, y, 1, 1);
        }
        ctx.globalAlpha = 1;
    }

    /* ---------- the rare skies ---------- */

    paintHail(dt) {
        const { ctx, w, h, t } = this;
        const A = this.fade;
        this.paintRain(dt, false);
        for (const s of this.hail) {
            s.y += s.v * dt;
            s.x += s.sw * dt;
            if (s.y > h + 3) {
                s.y = -4;
                s.x = Math.random() * w;
            }
            if (s.x < -4)
                s.x = w + 3;
            else if (s.x > w + 4)
                s.x = -3;
            ctx.globalAlpha = A * s.a * (0.7 + 0.3 * Math.sin(t * 5 + s.y));
            ctx.fillStyle = s.c;
            ctx.fillRect(s.x | 0, s.y | 0, s.r, s.r);
            if (s.r > 1)
                ctx.fillRect((s.x - 1) | 0, (s.y + 1) | 0, 1, 1);
        }
        ctx.globalAlpha = 1;
    }

    paintTornado(dt) {
        const { ctx, w, h, t } = this;
        const A = this.fade;
        const tor = this.tornado;
        if (!tor)
            return;
        const cx = tor.cx + Math.sin(t * tor.sp + tor.p) * tor.sway;
        // A bruise of cloud over the funnel.
        for (let y = 0; y < h * 0.18; y += 4) {
            ctx.globalAlpha = A * 0.09 * (1 - y / (h * 0.18));
            ctx.fillStyle = '#1a1026';
            ctx.fillRect(0, y, w, 4);
        }
        // The funnel itself: stacked elliptical rings, wide up top, narrow below.
        for (let i = 0; i < 10; i++) {
            const u = i / 9;
            const y = u * h * 0.96;
            const rw = (0.15 * (1 - u) + 0.022) * w;
            ctx.globalAlpha = A * (0.05 + 0.05 * (1 - u));
            ctx.fillStyle = '#2a2238';
            ctx.fillRect((cx - rw) | 0, y | 0, Math.max(2, (rw * 2) | 0), Math.max(2, (h * 0.018) | 0));
        }
        // Debris and dust caught in the spin.
        for (const p of this.funnel) {
            p.a += p.sp * dt * (1 + p.u * 1.5);
            const radius = ((0.11 * (1 - p.u) + 0.018) * w) * (0.55 + 0.45 * Math.sin(p.a * 0.7 + p.u * 5));
            const x = cx + Math.cos(p.a) * radius * 1.7;
            const y = p.u * h * 0.98 + Math.sin(p.a * 1.3 + t) * 2;
            ctx.globalAlpha = A * p.al * (0.45 + 0.55 * Math.sin(p.a * 2.2 + t * 0.8));
            ctx.fillStyle = p.c;
            ctx.fillRect(x | 0, y | 0, p.s, p.s);
            if (p.s > 1)
                ctx.fillRect((x + 1) | 0, (y - 1) | 0, 1, 1);
        }
        ctx.globalAlpha = 1;
    }

    paintMeteor(dt) {
        const { ctx, w, h, t } = this;
        const A = this.fade;
        for (const s of this.stars) {
            ctx.globalAlpha = A * s.a * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.s + s.p)));
            ctx.fillStyle = s.c;
            ctx.fillRect(s.x | 0, s.y | 0, s.r, s.r);
        }
        this.meteorTimer -= dt;
        if (this.meteorTimer <= 0 && this.meteors.length < 7) {
            const big = Math.random() < 0.14;
            const vx = rand(-170, -90);
            const vy = rand(95, 185);
            this.meteors.push({
                x: rand(w * 0.15, w * 1.15),
                y: rand(-h * 0.2, h * 0.4),
                vx,
                vy,
                big,
                len: big ? rand(9, 16) : rand(4, 10),
                life: rand(0.6, 1.5),
                max: 1.5,
                exploded: false,
            });
            this.meteorTimer = big ? rand(0.9, 2.1) : rand(0.22, 0.8);
        }
        for (let i = this.meteors.length - 1; i >= 0; i--) {
            const m = this.meteors[i];
            m.life -= dt;
            m.x += m.vx * dt;
            m.y += m.vy * dt;
            if (m.life <= 0 || m.y > h + 12 || m.x < -24) {
                this.meteors.splice(i, 1);
                continue;
            }
            const e = Math.min(1, m.life / 0.5);
            const tail = m.big ? 6 : 4;
            for (let k = 0; k < tail; k++) {
                const px = m.x - m.vx * 0.012 * k;
                const py = m.y - m.vy * 0.012 * k;
                ctx.globalAlpha = A * e * (1 - k / tail) * (m.big ? 0.9 : 0.75);
                ctx.fillStyle = k === 0 ? '#ffffff' : k < 2 ? '#ffd04a' : k < 4 ? '#ff7a3d' : '#c74e1f';
                const s = k < 2 ? (m.big ? 3 : 2) : 1;
                ctx.fillRect(px | 0, py | 0, s, s);
            }
            if (m.big && !m.exploded && m.y > h * 0.55) {
                m.exploded = true;
                this.shocks.push({ x: m.x, y: m.y, r: 2, life: 1.1, max: 1.1, c: '#ff7a3d' });
                this.flash = Math.min(1, this.flash + 0.55);
            }
        }
        for (let i = this.shocks.length - 1; i >= 0; i--) {
            const s = this.shocks[i];
            s.life -= dt;
            s.r += dt * Math.max(w, h) * 0.45;
            if (s.life <= 0) {
                this.shocks.splice(i, 1);
                continue;
            }
            const e = s.life / s.max;
            ctx.globalAlpha = A * e * 0.8;
            ctx.fillStyle = e > 0.6 ? '#ffffff' : s.c;
            for (let a = 0; a < TAU; a += 0.12)
                ctx.fillRect((s.x + Math.cos(a) * s.r) | 0, (s.y + Math.sin(a) * s.r) | 0, 2, 2);
        }
        if (this.flash > 0) {
            ctx.globalAlpha = A * this.flash * 0.14;
            ctx.fillStyle = '#ffd04a';
            ctx.fillRect(0, 0, w, h);
            this.flash = Math.max(0, this.flash - dt * 2.4);
        }
        ctx.globalAlpha = 1;
    }

    paintPrism(dt) {
        const { ctx, w, h, t } = this;
        const A = this.fade;
        ctx.globalAlpha = A * 0.06;
        ctx.fillStyle = '#2a1040';
        ctx.fillRect(0, 0, w, h);
        // Seven hard light bands falling through the glass at an angle.
        for (const r of this.ribbons) {
            for (let y = 0; y < h; y += 2) {
                const x = ((r.off + t * r.sp - y * 0.72) % (w + 60)) - 30;
                const wobble = Math.sin(y * r.f + t * 0.9 + r.p) * 5;
                ctx.globalAlpha = A * (0.06 + 0.07 * (0.5 + 0.5 * Math.sin(y * 0.06 + t * 0.7 + r.p)));
                ctx.fillStyle = r.c;
                ctx.fillRect((x + wobble) | 0, y, 3, 2);
            }
        }
        for (const s of this.stars) {
            const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.s + s.p));
            ctx.globalAlpha = A * s.a * tw;
            ctx.fillStyle = s.c;
            ctx.fillRect(s.x | 0, s.y | 0, s.r, s.r);
            if (s.r > 1 && tw > 0.7) {
                ctx.globalAlpha = A * 0.5;
                ctx.fillStyle = '#ffffff';
                ctx.fillRect((s.x - 1) | 0, s.y | 0, 1, 1);
                ctx.fillRect((s.x + 1) | 0, s.y | 0, 1, 1);
            }
        }
        ctx.globalAlpha = 1;
    }

    paintVolcano(dt) {
        const { ctx, w, h, t } = this;
        const A = this.fade;
        // The horizon keeps a dull furnace glow.
        for (let y = h * 0.62; y < h; y += 3) {
            const k = (y - h * 0.62) / (h * 0.38);
            ctx.globalAlpha = A * (0.02 + 0.09 * k * (0.7 + 0.3 * Math.sin(t * 1.6)));
            ctx.fillStyle = '#ff5a2a';
            ctx.fillRect(0, y | 0, w, 3);
        }
        for (const s of this.smoke) {
            s.x += s.v * dt;
            if (s.x > w + 30)
                s.x = -30;
            ctx.globalAlpha = A * s.a * (0.5 + 0.5 * Math.sin(t * 0.5 + s.p));
            ctx.fillStyle = '#24222d';
            ctx.fillRect(s.x | 0, (s.y + Math.sin(t * 0.4 + s.p) * 4) | 0, s.w, s.h);
        }
        for (const c of this.cinders) {
            c.y -= c.v * dt;
            c.x += Math.sin(t * 0.9 + c.p) * c.sw * dt * 0.6;
            if (c.y < -4) {
                c.y = h + 3;
                c.x = Math.random() * w;
            }
            if (c.x < -3)
                c.x = w + 2;
            else if (c.x > w + 3)
                c.x = -2;
            ctx.globalAlpha = A * c.a * (0.55 + 0.45 * Math.sin(t * 2.2 + c.p));
            ctx.fillStyle = c.c;
            ctx.fillRect(c.x | 0, c.y | 0, c.s, c.s);
            if (c.s > 1) {
                ctx.fillStyle = '#ffd04a';
                ctx.fillRect(c.x | 0, (c.y - 1) | 0, 1, 1);
            }
        }
        this.eruptTimer -= dt;
        if (this.eruptTimer <= 0) {
            this.eruptTimer = rand(2.2, 5.4);
            this.flash = Math.max(this.flash, 0.85);
            for (let i = 0; i < 18 && this.cinders.length < 280; i++) {
                this.cinders.push({
                    x: rand(w * 0.2, w * 0.8),
                    y: h + rand(0, 8),
                    v: rand(28, 70),
                    sw: rand(4, 20),
                    s: Math.random() < 0.4 ? 2 : 1,
                    p: rand(0, TAU),
                    a: rand(0.5, 1),
                    c: Math.random() < 0.5 ? '#ff7a3d' : '#ffd04a',
                });
            }
        }
        if (this.flash > 0) {
            ctx.globalAlpha = A * this.flash * 0.1;
            ctx.fillStyle = '#ff7a3d';
            ctx.fillRect(0, 0, w, h);
            this.flash = Math.max(0, this.flash - dt * 2.4);
        }
        ctx.globalAlpha = 1;
    }

    paintSolar(dt) {
        const { ctx, w, h, t } = this;
        const A = this.fade;
        const cx = w * 0.82;
        const cy = h * 0.02;
        const R = Math.max(10, Math.min(w, h) * 0.2);
        // The star itself, in hard pixel rings.
        this.pixelDisc(cx, cy, R + 5, '#c74e1f', A * 0.16);
        this.pixelDisc(cx, cy, R, '#ff7a3d', A * 0.36);
        this.pixelDisc(cx, cy, R * 0.82, '#ffd04a', A * 0.6);
        this.pixelDisc(cx, cy, R * 0.55, '#fff4b0', A * 0.9);
        // Rotating flare rays.
        for (const r of this.rays) {
            r.a += r.sp * dt;
            const len = (r.len + 0.03 * Math.sin(t * 1.4 + r.p)) * Math.max(w, h);
            const x0 = cx + Math.cos(r.a) * (R * 0.9);
            const y0 = cy + Math.sin(r.a) * (R * 0.9);
            ctx.globalAlpha = A * (0.22 + 0.2 * Math.sin(t * 2 + r.p));
            ctx.fillStyle = r.w > 1 ? '#ffe066' : '#ffd04a';
            for (let d = 0; d < len; d += 2) {
                const x = x0 + Math.cos(r.a) * d;
                const y = y0 + Math.sin(r.a) * d;
                if (x < -2 || x > w + 2 || y < -2 || y > h + 2)
                    continue;
                ctx.fillRect(x | 0, y | 0, r.w, 1);
            }
        }
        // Solar wind blowing across the lower half.
        for (const s of this.streaks) {
            s.x -= s.v * dt;
            s.y += Math.sin(t * s.s + s.p) * 0.1;
            if (s.x < -14) {
                s.x = w + 14;
                s.y = Math.random() * h;
            }
            ctx.globalAlpha = A * s.a;
            ctx.fillStyle = s.c;
            ctx.fillRect(s.x | 0, s.y | 0, s.len, 1);
        }
        this.solarPulse = (this.solarPulse + dt * 0.9) % 1;
        ctx.globalAlpha = A * Math.sin(this.solarPulse * Math.PI) * 0.06;
        ctx.fillStyle = '#fff4b0';
        ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = 1;
    }

    paintBloodmoon(dt) {
        const { ctx, w, h, t } = this;
        const A = this.fade;
        ctx.globalAlpha = A * 0.08;
        ctx.fillStyle = '#5c0f24';
        ctx.fillRect(0, 0, w, h * 0.7);
        for (const s of this.stars) {
            ctx.globalAlpha = A * s.a * (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 1.4 + s.p)));
            ctx.fillStyle = s.c;
            ctx.fillRect(s.x | 0, s.y | 0, s.r, s.r);
        }
        for (const m of this.moons) {
            const pulse = 0.5 + 0.5 * Math.sin(t * 1.2 + m.p);
            this.pixelDisc(m.x, m.y, m.r * 1.35, '#5c0f24', A * 0.25);
            this.pixelDisc(m.x, m.y, m.r, '#a01845', A * 0.85);
            this.pixelDisc(m.x, m.y, m.r * 0.86, '#d92e55', A * 0.9);
            // Craters.
            ctx.globalAlpha = A * 0.5;
            ctx.fillStyle = '#5c0f24';
            const craters = [[-0.35, -0.2, 0.2], [0.25, 0.15, 0.14], [0.05, -0.45, 0.1], [-0.15, 0.4, 0.12]];
            for (const [dx, dy, cr] of craters) {
                ctx.fillRect((m.x + dx * m.r) | 0, (m.y + dy * m.r) | 0, Math.max(1, (cr * m.r) | 0), Math.max(1, (cr * m.r) | 0));
            }
            // A crimson corona that breathes.
            ctx.globalAlpha = A * (0.08 + 0.1 * pulse);
            ctx.fillStyle = '#ff3355';
            for (let a = 0; a < TAU; a += 0.1) {
                ctx.fillRect((m.x + Math.cos(a) * m.r * 1.5) | 0, (m.y + Math.sin(a) * m.r * 1.5) | 0, 2, 2);
            }
        }
        for (const b of this.bands) {
            for (let x = -16; x < w + 16; x += 8) {
                const yy = b.y + Math.sin((x + t * b.s * 10) * b.f + b.p) * b.amp;
                ctx.globalAlpha = A * b.a * (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(x * 0.03 + t * b.s + b.p)));
                ctx.fillStyle = b.c;
                ctx.fillRect(x | 0, yy | 0, 8, Math.max(2, b.h));
            }
        }
        ctx.globalAlpha = 1;
    }

    paintSupernova(dt) {
        const { ctx, w, h, t } = this;
        const A = this.fade;
        const cx = w * 0.5;
        const cy = h * 0.32;
        for (const s of this.stars) {
            ctx.globalAlpha = A * s.a * (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * s.s * 2 + s.p)));
            ctx.fillStyle = s.c;
            ctx.fillRect(s.x | 0, s.y | 0, s.r, s.r);
        }
        // Expanding shock fronts.
        this.burstTimer -= dt;
        if (this.burstTimer <= 0) {
            this.burstTimer = rand(0.9, 2.2);
            this.shocks.push({ r: 2, life: 1.7, max: 1.7, c: Math.random() < 0.5 ? '#ff9ae0' : '#ffd04a' });
            this.flash = Math.max(this.flash, 0.7);
        }
        for (let i = this.shocks.length - 1; i >= 0; i--) {
            const s = this.shocks[i];
            s.life -= dt;
            s.r += dt * Math.max(w, h) * 0.42;
            if (s.life <= 0) {
                this.shocks.splice(i, 1);
                continue;
            }
            const e = s.life / s.max;
            ctx.globalAlpha = A * e * 0.85;
            ctx.fillStyle = e > 0.55 ? '#ffffff' : s.c;
            for (let a = 0; a < TAU; a += 0.07) {
                const x = cx + Math.cos(a) * s.r;
                const y = cy + Math.sin(a) * s.r * 0.82;
                if (x < 0 || x > w || y < 0 || y > h)
                    continue;
                ctx.fillRect(x | 0, y | 0, 2, 2);
            }
        }
        // A slowly turning crown of light.
        const corePulse = 0.5 + 0.5 * Math.sin(t * 2.2);
        this.pixelDisc(cx, cy, 7 + corePulse * 3, '#ff9ae0', A * 0.2);
        this.pixelDisc(cx, cy, 4 + corePulse * 2, '#fff4b0', A * 0.55);
        this.pixelDisc(cx, cy, 2, '#ffffff', A * 0.95);
        for (let i = 0; i < 20; i++) {
            const a = (i / 20) * TAU + t * 0.18;
            const len = (0.06 + 0.045 * Math.sin(t * 2.5 + i * 1.7)) * Math.max(w, h);
            ctx.globalAlpha = A * (0.18 + 0.2 * (0.5 + 0.5 * Math.sin(t * 2 + i)));
            ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#ffd04a' : '#ff9ae0';
            for (let d = 3; d < len; d += 3)
                ctx.fillRect((cx + Math.cos(a) * d) | 0, (cy + Math.sin(a) * d) | 0, 1, 1);
        }
        if (this.flash > 0) {
            ctx.globalAlpha = A * this.flash * 0.18;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, w, h);
            this.flash = Math.max(0, this.flash - dt * 3);
        }
        ctx.globalAlpha = 1;
    }

    /** A hard-edged pixel circle, used by the celestial skies. */
    pixelDisc(cx, cy, r, color, alpha = 1) {
        const { ctx, w, h } = this;
        const x0 = Math.max(0, Math.floor(cx - r));
        const x1 = Math.min(w - 1, Math.ceil(cx + r));
        const y0 = Math.max(0, Math.floor(cy - r));
        const y1 = Math.min(h - 1, Math.ceil(cy + r));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        for (let y = y0; y <= y1; y++) {
            for (let x = x0; x <= x1; x++) {
                const dx = x + 0.5 - cx;
                const dy = y + 0.5 - cy;
                if (dx * dx + dy * dy <= r * r)
                    ctx.fillRect(x, y, 1, 1);
            }
        }
    }
}
