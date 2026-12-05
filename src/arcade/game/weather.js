/**
 * Time-based weather for One in a Zillion.
 *
 * The world clock is divided into five-minute windows. Each window picks a sky
 * from a weighted table using a hash of the window index, so every player sees
 * the same weather at the same time without a server. While a sky is up, every
 * roll has a chance to catch one of its mutations; a mutation multiplies that
 * roll's luck and is revealed with the result.
 *
 * Weight runs opposite to power: the calm skies arrive often and lend small
 * multipliers, while the rare skies are almost impossible to catch and can
 * multiply luck twelve times over. Each mutation owns a hard-pixel effect,
 * drawn on the digits and in a particle frame around the tray.
 */
import { useSyncExternalStore } from 'react';
import { MUTATION_STYLE } from './mutationStyle';
import { WEATHERS } from './weatherData';

export { WEATHERS };

/** How long one sky lasts. Long enough to feel like weather, short enough to see it move. */
export const WEATHER_WINDOW_MS = 5 * 60 * 1000;


const TOTAL_WEIGHT = WEATHERS.reduce((sum, w) => sum + w.weight, 0);
const BY_ID = new Map(WEATHERS.map((w) => [w.id, w]));


const mix = (a) => {
    let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
    return (h ^ (h >>> 16)) >>> 0;
};

function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** The sky for one window. Deterministic: every player agrees. */
export function weatherForSlot(slot) {
    const rng = mulberry32(mix(slot));
    let roll = rng() * TOTAL_WEIGHT;
    for (const w of WEATHERS) {
        roll -= w.weight;
        if (roll < 0)
            return w;
    }
    return WEATHERS[WEATHERS.length - 1];
}

export const slotOf = (now = Date.now()) => Math.floor(now / WEATHER_WINDOW_MS);
export const weatherFor = (now = Date.now()) => weatherForSlot(slotOf(now));

/** Everything the UI needs for the current sky, refreshed once a second. */
export function weatherState(now = Date.now()) {
    const slot = slotOf(now);
    const startsAt = slot * WEATHER_WINDOW_MS;
    const endsAt = startsAt + WEATHER_WINDOW_MS;
    return {
        now,
        slot,
        weather: overrideWeatherId ? weatherById(overrideWeatherId) : weatherForSlot(slot),
        overridden: overrideWeatherId !== null,
        startsAt,
        endsAt,
        remainingMs: Math.max(0, endsAt - now),
        remainingSec: Math.max(0, Math.ceil((endsAt - now) / 1000)),
        progress: Math.min(1, Math.max(0, (now - startsAt) / WEATHER_WINDOW_MS)),
    };
}

/** `m:ss` clock for countdowns. */
export function formatClock(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** Chance one named mutation lands on any given roll. */
export function mutationOdds(weather, mutation) {
    const total = weather.mutations.reduce((sum, m) => sum + m.weight, 0) || 1;
    return weather.mutationChance * (mutation.weight / total);
}

/**
 * Roll for a mutation under the current sky. Returns a mutation decorated with
 * its weather, or null when the sky has nothing for this roll.
 */
function decorateMutation(weather, chosen) {
    const style = MUTATION_STYLE[chosen.id] ?? { fx: 'burst', palette: [weather.accent, weather.accent2, '#ffffff'] };
    const palette = style.palette ?? [weather.accent, weather.accent2, '#ffffff'];
    return {
        ...chosen,
        weatherId: weather.id,
        weatherName: weather.name,
        icon: weather.icon,
        skin: chosen.id,
        fx: style.fx ?? 'burst',
        palette,
        accent: palette[0],
        accent2: palette[1],
        odds: mutationOdds(weather, chosen),
    };
}

export function rollMutation(weather = weatherFor(), rng = Math.random, chanceScale = 1) {
    if (!weather || rng() >= Math.min(1, weather.mutationChance * chanceScale))
        return null;
    const total = weather.mutations.reduce((sum, m) => sum + m.weight, 0);
    let pick = rng() * total;
    let chosen = weather.mutations[weather.mutations.length - 1];
    for (const m of weather.mutations) {
        pick -= m.weight;
        if (pick < 0) {
            chosen = m;
            break;
        }
    }
    return mutationById(weather, chosen.id);
}

/** Resolve one exact mutation for the admin panel's one-roll override. */
export function mutationById(weather, id) {
    const chosen = weather?.mutations.find((m) => m.id === id);
    if (!weather || !chosen)
        return null;
    return decorateMutation(weather, chosen);
}

/** The strongest mutation a sky can offer, for MUTATION MAGNET. */
export function bestMutation(weather = weatherFor()) {
    if (!weather || !weather.mutations.length)
        return null;
    const chosen = weather.mutations.reduce((best, m) => (m.luck > best.luck ? m : best));
    return decorateMutation(weather, chosen);
}

export const weatherById = (id) => BY_ID.get(id) ?? WEATHERS[0];

/* ---------- live store ---------- */

let snapshot = null;
let timer = 0;
let overrideWeatherId = null;
const listeners = new Set();

/**
 * Admin-only weather lock. Null returns every screen and roll to the world clock.
 * @param {string | null} [id]
 */
export function setWeatherOverride(id = null) {
    overrideWeatherId = id && BY_ID.has(id) ? id : null;
    snapshot = weatherState();
    listeners.forEach((listener) => listener());
    return snapshot.weather;
}

const getSnapshot = () => {
    if (!snapshot)
        snapshot = weatherState();
    return snapshot;
};

function tick() {
    const next = weatherState();
    if (!snapshot || next.slot !== snapshot.slot || next.remainingSec !== snapshot.remainingSec) {
        snapshot = next;
        listeners.forEach((listener) => listener());
    }
}

function subscribe(listener) {
    listeners.add(listener);
    if (!timer && typeof window !== 'undefined') {
        timer = window.setInterval(tick, 1000);
        tick();
    }
    return () => {
        listeners.delete(listener);
        if (!listeners.size && timer) {
            window.clearInterval(timer);
            timer = 0;
        }
    };
}

/** Live weather for components. Updates once a second. */
export const useWeather = () => useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

/** Fresh sky for the roll pipeline (not the React cache). */
export const currentWeather = (now = Date.now()) => overrideWeatherId ? weatherById(overrideWeatherId) : weatherFor(now);
