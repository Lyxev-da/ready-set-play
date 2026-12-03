/**
 * Time-based weather for One in a Zillion.
 *
 * The world clock is divided into fixed windows. Each window picks a sky from
 * a weighted table using a hash of the window index, so every player sees the
 * same weather at the same time without a server. While a sky is up, every
 * roll has a chance to catch one of its mutations; a mutation multiplies that
 * roll's luck and is revealed with the result.
 */
import { useSyncExternalStore } from 'react';

/** How long one sky lasts. Kept short enough to see several in a session. */
export const WEATHER_WINDOW_MS = 10 * 60 * 1000;

export const WEATHERS = [
    {
        id: 'clear',
        kind: 'clear',
        name: 'CLEAR SKIES',
        icon: 'wxClear',
        accent: '#ffd04a',
        accent2: '#ff9a55',
        weight: 16,
        mutationChance: 0.26,
        desc: 'A calm golden sky. Warm light drifts across the arcade and the dice fall true.',
        mutations: [
            { id: 'tailwind', name: 'TAILWIND', luck: 1.3, weight: 60, desc: 'A gentle push steers the dice toward better numbers.' },
            { id: 'sunbeam', name: 'SUNBEAM', luck: 1.8, weight: 40, desc: 'One perfect ray catches the odds and holds them.' },
        ],
    },
    {
        id: 'rain',
        kind: 'rain',
        name: 'RAIN',
        icon: 'wxRain',
        accent: '#58a0f7',
        accent2: '#8eeae8',
        weight: 17,
        mutationChance: 0.3,
        desc: 'Soft rain taps the roof. Puddles ripple under the arcade lights.',
        mutations: [
            { id: 'drizzle', name: 'DRIZZLE', luck: 1.4, weight: 55, desc: 'A fine mist settles the numbers into place.' },
            { id: 'downpour', name: 'DOWNPOUR', luck: 2.0, weight: 30, desc: 'The sky opens and the dice ride the flood.' },
            { id: 'monsoon', name: 'MONSOON', luck: 2.6, weight: 15, desc: 'A wall of water. Every digit comes down lucky.' },
        ],
    },
    {
        id: 'storm',
        kind: 'storm',
        name: 'THUNDERSTORM',
        icon: 'wxStorm',
        accent: '#b98cff',
        accent2: '#ffffff',
        weight: 14,
        mutationChance: 0.32,
        desc: 'Static crawls across the cabinet. Lightning turns the dark into daylight.',
        mutations: [
            { id: 'static', name: 'STATIC', luck: 1.5, weight: 50, desc: 'The charge lifts every hair and every digit.' },
            { id: 'thunderclap', name: 'THUNDERCLAP', luck: 2.1, weight: 32, desc: 'One crack of thunder and the dice jump.' },
            { id: 'supercell', name: 'SUPERCELL', luck: 3.0, weight: 18, desc: 'A storm with a mind of its own. It wants you to win.' },
        ],
    },
    {
        id: 'snow',
        kind: 'snow',
        name: 'SNOWFALL',
        icon: 'wxSnow',
        accent: '#8eeae8',
        accent2: '#ffffff',
        weight: 15,
        mutationChance: 0.3,
        desc: 'Quiet snow gathers on the sill. The whole arcade turns still and bright.',
        mutations: [
            { id: 'flurry', name: 'FLURRY', luck: 1.4, weight: 50, desc: 'A soft swirl nudges the roll somewhere better.' },
            { id: 'frostbite', name: 'FROSTBITE', luck: 2.0, weight: 32, desc: 'The cold freezes a bad roll before it can land.' },
            { id: 'blizzard', name: 'BLIZZARD', luck: 2.8, weight: 18, desc: 'Whiteout. Only the lucky numbers stay visible.' },
        ],
    },
    {
        id: 'fog',
        kind: 'fog',
        name: 'FOG',
        icon: 'wxFog',
        accent: '#a3a7bb',
        accent2: '#d0d3df',
        weight: 15,
        mutationChance: 0.28,
        desc: 'The street disappears into grey. The cabinet glows like a lighthouse.',
        mutations: [
            { id: 'haze', name: 'HAZE', luck: 1.4, weight: 50, desc: 'The blur hides the dull numbers from you.' },
            { id: 'phantom', name: 'PHANTOM', luck: 2.0, weight: 32, desc: 'Something moves in the mist and leaves luck behind.' },
            { id: 'whiteout', name: 'WHITEOUT', luck: 2.6, weight: 18, desc: 'The world goes blank. The dice know the way.' },
        ],
    },
    {
        id: 'aurora',
        kind: 'aurora',
        name: 'AURORA',
        icon: 'wxAurora',
        accent: '#ff9ae0',
        accent2: '#8eeae8',
        weight: 11,
        mutationChance: 0.26,
        desc: 'Ribbons of light unroll across a star-filled sky. The arcade hums with them.',
        mutations: [
            { id: 'starfall', name: 'STARFALL', luck: 1.6, weight: 50, desc: 'A shooting star crosses the tray at the right moment.' },
            { id: 'polar', name: 'POLAR LIGHT', luck: 2.2, weight: 32, desc: 'The ribbons bend the odds into a brighter shape.' },
            { id: 'voidwave', name: 'VOIDWAVE', luck: 3.0, weight: 18, desc: 'A wave of night rolls through and rewrites the roll.' },
        ],
    },
    {
        id: 'sand',
        kind: 'sand',
        name: 'SANDSTORM',
        icon: 'wxSand',
        accent: '#ff9a55',
        accent2: '#ffd04a',
        weight: 12,
        mutationChance: 0.3,
        desc: 'Dust streams sideways past the window. The air shimmers with heat.',
        mutations: [
            { id: 'dustdevil', name: 'DUST DEVIL', luck: 1.5, weight: 50, desc: 'A spinning column carries the dice somewhere strange.' },
            { id: 'mirage', name: 'MIRAGE', luck: 2.1, weight: 32, desc: 'For a second the tray shows a number that is not there yet.' },
            { id: 'haboob', name: 'HABOOB', luck: 2.9, weight: 18, desc: 'The whole horizon arrives at once. So does your luck.' },
        ],
    },
];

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
    const forecast = [];
    for (let i = 1; i <= 3; i++) {
        const s = slot + i;
        forecast.push({
            slot: s,
            weather: weatherForSlot(s),
            startsAt: s * WEATHER_WINDOW_MS,
            endsAt: (s + 1) * WEATHER_WINDOW_MS,
        });
    }
    return {
        now,
        slot,
        weather: weatherForSlot(slot),
        startsAt,
        endsAt,
        remainingMs: Math.max(0, endsAt - now),
        remainingSec: Math.max(0, Math.ceil((endsAt - now) / 1000)),
        progress: Math.min(1, Math.max(0, (now - startsAt) / WEATHER_WINDOW_MS)),
        forecast,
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
export function rollMutation(weather = weatherFor(), rng = Math.random) {
    if (!weather || rng() >= weather.mutationChance)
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
    return {
        ...chosen,
        weatherId: weather.id,
        weatherName: weather.name,
        icon: weather.icon,
        accent: weather.accent,
        accent2: weather.accent2,
        odds: mutationOdds(weather, chosen),
    };
}

export const weatherById = (id) => BY_ID.get(id) ?? WEATHERS[0];

/* ---------- live store ---------- */

let snapshot = null;
let timer = 0;
const listeners = new Set();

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
export const currentWeather = (now = Date.now()) => weatherFor(now);
