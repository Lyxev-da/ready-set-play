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
 * multipliers, while the legendary skies are almost impossible to catch and
 * can multiply luck twenty times over. Stranger skies also carry a skin, which
 * paints the mutated digits with their own pixel art.
 */
import { useSyncExternalStore } from 'react';

/** How long one sky lasts. Long enough to feel like weather, short enough to see it move. */
export const WEATHER_WINDOW_MS = 5 * 60 * 1000;

export const WEATHERS = [
    {
        id: 'clear',
        kind: 'clear',
        name: 'CLEAR SKIES',
        icon: 'wxClear',
        accent: '#ffd04a',
        accent2: '#ff9a55',
        skin: 'sun',
        weight: 22,
        mutationChance: 0.25,
        desc: 'A calm golden sky. Warm light drifts across the arcade and the dice fall true.',
        mutations: [
            { id: 'tailwind', name: 'TAILWIND', luck: 1.3, weight: 65, desc: 'A gentle push steers the dice toward better numbers.' },
            { id: 'sunbeam', name: 'SUNBEAM', luck: 1.8, weight: 35, desc: 'One perfect ray catches the odds and holds them.' },
        ],
    },
    {
        id: 'fog',
        kind: 'fog',
        name: 'FOG',
        icon: 'wxFog',
        accent: '#a3a7bb',
        accent2: '#d0d3df',
        skin: 'fog',
        weight: 19,
        mutationChance: 0.26,
        desc: 'The street disappears into grey. The cabinet glows like a lighthouse.',
        mutations: [
            { id: 'haze', name: 'HAZE', luck: 1.4, weight: 60, desc: 'The blur hides the dull numbers from you.' },
            { id: 'phantom', name: 'PHANTOM', luck: 1.9, weight: 28, desc: 'Something moves in the mist and leaves luck behind.' },
            { id: 'whiteout', name: 'WHITEOUT', luck: 2.0, weight: 12, desc: 'The world goes blank. The dice know the way.' },
        ],
    },
    {
        id: 'rain',
        kind: 'rain',
        name: 'RAIN',
        icon: 'wxRain',
        accent: '#58a0f7',
        accent2: '#8eeae8',
        skin: 'rain',
        weight: 17,
        mutationChance: 0.27,
        desc: 'Soft rain taps the roof. Puddles ripple under the arcade lights.',
        mutations: [
            { id: 'drizzle', name: 'DRIZZLE', luck: 1.4, weight: 60, desc: 'A fine mist settles the numbers into place.' },
            { id: 'downpour', name: 'DOWNPOUR', luck: 1.9, weight: 28, desc: 'The sky opens and the dice ride the flood.' },
            { id: 'monsoon', name: 'MONSOON', luck: 2.2, weight: 12, desc: 'A wall of water. Every digit comes down lucky.' },
        ],
    },
    {
        id: 'sand',
        kind: 'sand',
        name: 'SANDSTORM',
        icon: 'wxSand',
        accent: '#ff9a55',
        accent2: '#ffd04a',
        skin: 'sand',
        weight: 15,
        mutationChance: 0.28,
        desc: 'Dust streams sideways past the window. The air shimmers with heat.',
        mutations: [
            { id: 'dustdevil', name: 'DUST DEVIL', luck: 1.5, weight: 60, desc: 'A spinning column carries the dice somewhere strange.' },
            { id: 'mirage', name: 'MIRAGE', luck: 2.0, weight: 28, desc: 'For a second the tray shows a number that is not there yet.' },
            { id: 'haboob', name: 'HABOOB', luck: 2.4, weight: 12, desc: 'The whole horizon arrives at once. So does your luck.' },
        ],
    },
    {
        id: 'snow',
        kind: 'snow',
        name: 'SNOWFALL',
        icon: 'wxSnow',
        accent: '#8eeae8',
        accent2: '#ffffff',
        skin: 'ice',
        weight: 13,
        mutationChance: 0.28,
        desc: 'Quiet snow gathers on the sill. The whole arcade turns still and bright.',
        mutations: [
            { id: 'flurry', name: 'FLURRY', luck: 1.4, weight: 60, desc: 'A soft swirl nudges the roll somewhere better.' },
            { id: 'frostbite', name: 'FROSTBITE', luck: 2.1, weight: 28, desc: 'The cold freezes a bad roll before it can land.' },
            { id: 'blizzard', name: 'BLIZZARD', luck: 2.6, weight: 12, desc: 'Whiteout. Only the lucky numbers stay visible.' },
        ],
    },
    {
        id: 'hail',
        kind: 'hail',
        name: 'HAILSTORM',
        icon: 'wxHail',
        accent: '#a8dcff',
        accent2: '#ffffff',
        skin: 'hail',
        weight: 11,
        mutationChance: 0.29,
        desc: 'Ice hammers the roof. The arcade shivers under a sheet of white.',
        mutations: [
            { id: 'sleet', name: 'SLEET', luck: 1.5, weight: 60, desc: 'Half-frozen rain rattles a better number loose.' },
            { id: 'icestorm', name: 'ICE STORM', luck: 2.2, weight: 28, desc: 'The glass ices over and the digits lock in your favour.' },
            { id: 'glacier', name: 'GLACIER', luck: 2.8, weight: 12, desc: 'A slow wall of ice arrives and shoves the odds uphill.' },
        ],
    },
    {
        id: 'storm',
        kind: 'storm',
        name: 'THUNDERSTORM',
        icon: 'wxStorm',
        accent: '#b98cff',
        accent2: '#ffffff',
        skin: 'electric',
        weight: 9,
        mutationChance: 0.3,
        desc: 'Static crawls across the cabinet. Lightning turns the dark into daylight.',
        mutations: [
            { id: 'static', name: 'STATIC', luck: 1.5, weight: 60, desc: 'The charge lifts every hair and every digit.' },
            { id: 'thunderclap', name: 'THUNDERCLAP', luck: 2.2, weight: 28, desc: 'One crack of thunder and the dice jump.' },
            { id: 'supercell', name: 'SUPERCELL', luck: 3.1, weight: 12, desc: 'A storm with a mind of its own. It wants you to win.' },
        ],
    },
    {
        id: 'aurora',
        kind: 'aurora',
        name: 'AURORA',
        icon: 'wxAurora',
        accent: '#ff9ae0',
        accent2: '#8eeae8',
        skin: 'aurora',
        weight: 7,
        mutationChance: 0.3,
        desc: 'Ribbons of light unroll across a star-filled sky. The arcade hums with them.',
        mutations: [
            { id: 'starfall', name: 'STARFALL', luck: 1.6, weight: 60, desc: 'A shooting star crosses the tray at the right moment.' },
            { id: 'polar', name: 'POLAR LIGHT', luck: 2.4, weight: 28, desc: 'The ribbons bend the odds into a brighter shape.' },
            { id: 'voidwave', name: 'VOIDWAVE', luck: 3.4, weight: 12, desc: 'A wave of night rolls through and rewrites the roll.' },
        ],
    },
    {
        id: 'tornado',
        kind: 'tornado',
        name: 'TORNADO',
        icon: 'wxTornado',
        accent: '#9b8fc4',
        accent2: '#d8d0ff',
        skin: 'wind',
        weight: 5.5,
        mutationChance: 0.31,
        desc: 'A funnel drops out of the dark and walks the street outside.',
        mutations: [
            { id: 'gust', name: 'GUST', luck: 1.8, weight: 60, desc: 'One hard shove and the dice skip past the bad numbers.' },
            { id: 'cyclone', name: 'CYCLONE', luck: 2.7, weight: 28, desc: 'The whole tray turns, and only the best digits stay upright.' },
            { id: 'vortex', name: 'VORTEX', luck: 4.0, weight: 12, desc: 'The funnel opens directly over the cabinet and gives nothing back.' },
        ],
    },
    {
        id: 'meteor',
        kind: 'meteor',
        name: 'METEOR SHOWER',
        icon: 'wxMeteor',
        accent: '#ff7a3d',
        accent2: '#ffd04a',
        skin: 'ember',
        weight: 4.2,
        mutationChance: 0.32,
        desc: 'The night splits open. Burning stones stitch gold across the sky.',
        mutations: [
            { id: 'shootingstar', name: 'SHOOTING STAR', luck: 2.0, weight: 60, desc: 'A falling light cuts across the roll at exactly the right angle.' },
            { id: 'impact', name: 'IMPACT', luck: 3.2, weight: 28, desc: 'A stone hits the tray and the numbers scatter into place.' },
            { id: 'extinction', name: 'EXTINCTION', luck: 5.0, weight: 12, desc: 'The sky ends. The ledgers survive. Your luck does too.' },
        ],
    },
    {
        id: 'prism',
        kind: 'prism',
        name: 'PRISM RAIN',
        icon: 'wxPrism',
        accent: '#ff9ae0',
        accent2: '#8eeae8',
        skin: 'prism',
        weight: 3.1,
        mutationChance: 0.32,
        desc: 'Rain and hard light braid into a rainbow that bends through the glass.',
        mutations: [
            { id: 'refraction', name: 'REFRACTION', luck: 2.4, weight: 60, desc: 'The light splits and shows the roll every colour it could be.' },
            { id: 'spectrum', name: 'SPECTRUM', luck: 3.8, weight: 28, desc: 'Seven bands of luck line up behind one number.' },
            { id: 'prismatic', name: 'PRISMATIC', luck: 6.5, weight: 12, desc: 'The cabinet throws a rainbow across the room. The roll lands inside it.' },
        ],
    },
    {
        id: 'volcano',
        kind: 'volcano',
        name: 'VOLCANIC ASH',
        icon: 'wxVolcano',
        accent: '#ff5a2a',
        accent2: '#ffd04a',
        skin: 'lava',
        weight: 2.3,
        mutationChance: 0.33,
        desc: 'A distant peak opens. Ash drifts down while the horizon glows.',
        mutations: [
            { id: 'cinder', name: 'CINDER', luck: 2.8, weight: 60, desc: 'A warm flake lands on the tray and burns a better number into it.' },
            { id: 'magma', name: 'MAGMA', luck: 4.6, weight: 28, desc: 'The odds melt and pour themselves into the right shape.' },
            { id: 'caldera', name: 'CALDERA', luck: 8.0, weight: 12, desc: 'The mountain empties itself over the arcade. Only rare numbers come out.' },
        ],
    },
    {
        id: 'solar',
        kind: 'solar',
        name: 'SOLAR FLARE',
        icon: 'wxSolar',
        accent: '#ffe066',
        accent2: '#ff9a55',
        skin: 'solar',
        weight: 1.6,
        mutationChance: 0.33,
        desc: 'The sun throws a flare across the sky and the cabinet drinks it in.',
        mutations: [
            { id: 'flare', name: 'FLARE', luck: 3.2, weight: 60, desc: 'A tongue of light licks across the tray and takes the bad numbers with it.' },
            { id: 'corona', name: 'CORONA', luck: 5.5, weight: 28, desc: 'The whole room goes white. The dice are still falling when it clears.' },
            { id: 'solarwind', name: 'SOLAR WIND', luck: 10.0, weight: 12, desc: 'A storm of particles crosses the arcade and every one of them is lucky.' },
        ],
    },
    {
        id: 'bloodmoon',
        kind: 'bloodmoon',
        name: 'BLOOD MOON',
        icon: 'wxBloodmoon',
        accent: '#ff3355',
        accent2: '#ffb3c0',
        skin: 'blood',
        weight: 1,
        mutationChance: 0.34,
        desc: 'The moon turns the colour of a warning light. Something answers it.',
        mutations: [
            { id: 'crimson', name: 'CRIMSON', luck: 4.0, weight: 60, desc: 'The red light finds the one number in the rack that matters.' },
            { id: 'bloodtide', name: 'BLOOD TIDE', luck: 7.0, weight: 28, desc: 'The sky bleeds luck into the tray until the odds drown.' },
            { id: 'redeclipse', name: 'RED ECLIPSE', luck: 14.0, weight: 12, desc: 'The moon goes out. When it comes back, the roll has already won.' },
        ],
    },
    {
        id: 'supernova',
        kind: 'supernova',
        name: 'SUPERNOVA',
        icon: 'wxSupernova',
        accent: '#ffffff',
        accent2: '#ff9ae0',
        skin: 'nova',
        weight: 0.6,
        mutationChance: 0.35,
        desc: 'A star dies on your shift, and for one impossible minute the arcade is the brightest thing left.',
        mutations: [
            { id: 'starburst', name: 'STARBURST', luck: 5.0, weight: 60, desc: 'A newborn star blinks inside the cabinet and points at your dice.' },
            { id: 'hypernova', name: 'HYPERNOVA', luck: 10.0, weight: 28, desc: 'Physics gives up. Every number in the rack rearranges itself in your favour.' },
            { id: 'bigbang', name: 'BIG BANG', luck: 20.0, weight: 12, desc: 'For a fraction of a second the arcade contains every roll that ever could be.' },
        ],
    },
];

const TOTAL_WEIGHT = WEATHERS.reduce((sum, w) => sum + w.weight, 0);
const BY_ID = new Map(WEATHERS.map((w) => [w.id, w]));

/**
 * Every named mutation owns a skin and a two-colour effect palette. The skin
 * classes live in mutationSkins.css; the palette is shared with the canvas
 * flourish so the particles match the digits.
 */
const MUTATION_STYLE = {
    tailwind: { skin: 'tailwind', accent: '#d7ffb0', accent2: '#ffd04a' },
    sunbeam: { skin: 'sunbeam', accent: '#fff4b0', accent2: '#ffd04a' },
    haze: { skin: 'haze', accent: '#a3a7bb', accent2: '#d0d3df' },
    phantom: { skin: 'phantom', accent: '#c9b6ff', accent2: '#8a45d8' },
    whiteout: { skin: 'whiteout', accent: '#ffffff', accent2: '#d0d3df' },
    drizzle: { skin: 'drizzle', accent: '#8eeae8', accent2: '#58a0f7' },
    downpour: { skin: 'downpour', accent: '#58a0f7', accent2: '#2f6fe0' },
    monsoon: { skin: 'monsoon', accent: '#49bcd1', accent2: '#58a0f7' },
    dustdevil: { skin: 'dustdevil', accent: '#ff9a55', accent2: '#ffd04a' },
    mirage: { skin: 'mirage', accent: '#ffd04a', accent2: '#ff9a55' },
    haboob: { skin: 'haboob', accent: '#c7791f', accent2: '#ff9a55' },
    flurry: { skin: 'flurry', accent: '#bff6ff', accent2: '#ffffff' },
    frostbite: { skin: 'frostbite', accent: '#8eeae8', accent2: '#ffffff' },
    blizzard: { skin: 'blizzard', accent: '#d9f6ff', accent2: '#8eeae8' },
    sleet: { skin: 'sleet', accent: '#a8dcff', accent2: '#ffffff' },
    icestorm: { skin: 'icestorm', accent: '#bfeaff', accent2: '#a8dcff' },
    glacier: { skin: 'glacier', accent: '#8eeae8', accent2: '#2450b0' },
    static: { skin: 'static', accent: '#b98cff', accent2: '#ffffff' },
    thunderclap: { skin: 'thunderclap', accent: '#ffe066', accent2: '#ffffff' },
    supercell: { skin: 'supercell', accent: '#8a45d8', accent2: '#ffe066' },
    starfall: { skin: 'starfall', accent: '#ffffff', accent2: '#c9b6ff' },
    polar: { skin: 'polar', accent: '#8eeae8', accent2: '#ff9ae0' },
    voidwave: { skin: 'voidwave', accent: '#b98cff', accent2: '#2a0a4a' },
    gust: { skin: 'gust', accent: '#d8d0ff', accent2: '#9b8fc4' },
    cyclone: { skin: 'cyclone', accent: '#9b8fc4', accent2: '#ffffff' },
    vortex: { skin: 'vortex', accent: '#8a45d8', accent2: '#c9b6ff' },
    shootingstar: { skin: 'shootingstar', accent: '#ffd04a', accent2: '#ffffff' },
    impact: { skin: 'impact', accent: '#ff7a3d', accent2: '#ffd04a' },
    extinction: { skin: 'extinction', accent: '#c74e1f', accent2: '#ff3355' },
    refraction: { skin: 'refraction', accent: '#8eeae8', accent2: '#ff9ae0' },
    spectrum: { skin: 'spectrum', accent: '#ffd04a', accent2: '#58cf7f' },
    prismatic: { skin: 'prismatic', accent: '#ff9ae0', accent2: '#8eeae8' },
    cinder: { skin: 'cinder', accent: '#ff7a3d', accent2: '#ffd04a' },
    magma: { skin: 'magma', accent: '#ff5a2a', accent2: '#ffd04a' },
    caldera: { skin: 'caldera', accent: '#ff3355', accent2: '#ff9a55' },
    flare: { skin: 'flare', accent: '#ffe066', accent2: '#ff9a55' },
    corona: { skin: 'corona', accent: '#fff4b0', accent2: '#ffe066' },
    solarwind: { skin: 'solarwind', accent: '#ffd04a', accent2: '#ffffff' },
    crimson: { skin: 'crimson', accent: '#ff3355', accent2: '#ffb3c0' },
    bloodtide: { skin: 'bloodtide', accent: '#a01845', accent2: '#ff3355' },
    redeclipse: { skin: 'redeclipse', accent: '#ff3355', accent2: '#5c0f24' },
    starburst: { skin: 'starburst', accent: '#ffffff', accent2: '#ffd04a' },
    hypernova: { skin: 'hypernova', accent: '#ff9ae0', accent2: '#ffffff' },
    bigbang: { skin: 'bigbang', accent: '#ffffff', accent2: '#ff9ae0' },
};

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
    const style = MUTATION_STYLE[chosen.id] ?? {
        skin: weather.skin,
        accent: weather.accent,
        accent2: weather.accent2,
    };
    return {
        ...chosen,
        weatherId: weather.id,
        weatherName: weather.name,
        icon: weather.icon,
        accent: style.accent,
        accent2: style.accent2,
        skin: style.skin,
        odds: mutationOdds(weather, chosen),
    };
}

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
    return mutationById(weather, chosen.id);
}

/** Resolve one exact mutation for the admin panel's one-roll override. */
export function mutationById(weather, id) {
    const chosen = weather?.mutations.find((m) => m.id === id);
    if (!weather || !chosen)
        return null;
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
