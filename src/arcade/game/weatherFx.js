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
        const { ctx, w, h } = this;
        const A = this.fade;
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
        ctx.globalAlpha = 1;
    }

    paintStorm(dt) {
        const { ctx, w, h, reduced } = this;
        const A = this.fade;
        // Low cloud shadow across the top.
        for (let y = 0; y < h * 0.3; y += 6) {
            ctx.globalAlpha = A * 0.07 * (1 - y / (h * 0.3));
            ctx.fillStyle = '#140b26';
            ctx.fillRect(0, y, w, 6);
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
        return { pts, life: 0.2, max: 0.2 };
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
        ctx.globalAlpha = 1;
    }
}
