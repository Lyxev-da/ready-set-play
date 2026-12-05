/**
 * Merchant cards.
 *
 * Two slots, sixteen bespoke cards and a small pack economy. Each card has its
 * own illustration (cardArt.js), type tag, rules text and flavour line.
 * Everything here is pure: the caller commits the returned save.
 */
export const CARD_SLOTS = 2;

export const RARITY_LABEL = {
    common: 'COMMON',
    uncommon: 'UNCOMMON',
    rare: 'RARE',
    epic: 'EPIC',
};
const RARITY_ORDER = ['common', 'uncommon', 'rare', 'epic'];

export const CARDS = [
    {
        id: 'lucky_seven',
        name: 'LUCKY DRUMSTICK',
        type: 'CRUMBS',
        rarity: 'common',
        icon: 'star',
        desc: 'Every roll containing a 7 pays +60% coins.',
        flavor: 'Seven is a promise. The other pieces are witnesses.',
    },
    {
        id: 'odd_ball',
        name: 'ODD NUGGET',
        type: 'CRUMBS',
        rarity: 'common',
        icon: 'die',
        desc: 'All-odd numbers pay +75% coins.',
        flavor: 'One, three, five, seven, nine. The odds are always odd.',
    },
    {
        id: 'mirror_mirror',
        name: 'MIRROR WING',
        type: 'PATTERN',
        rarity: 'common',
        icon: 'trophy',
        desc: 'Palindrome numbers pay triple coins.',
        flavor: 'The number looks back. Pay it twice.',
    },
    {
        id: 'even_keel',
        name: 'EVEN BASKET',
        type: 'CRUMBS',
        rarity: 'common',
        icon: 'die',
        desc: 'All-even numbers pay +75% coins.',
        flavor: 'A balanced basket is a beautiful thing.',
    },
    {
        id: 'second_chance',
        name: 'SECOND HELPING',
        type: 'CONTROL',
        rarity: 'uncommon',
        icon: 'gift',
        desc: 'If a natural roll finds no pattern, draw a second number and keep the better one.',
        flavor: 'The house hates a wasted roll.',
    },
    {
        id: 'collector',
        name: 'BUCKET COLLECTOR',
        type: 'CRUMBS',
        rarity: 'uncommon',
        icon: 'book',
        desc: 'Each unique digit in the roll adds +12% coins.',
        flavor: 'No two digits should ever be the same. Ideally.',
    },
    {
        id: 'nudge_drip',
        name: 'SAUCE DRIP',
        type: 'TEMPO',
        rarity: 'uncommon',
        icon: 'nudge',
        desc: 'Every roll has a 20% chance to bank an extra lucky nudge.',
        flavor: 'A little push here. A little luck there.',
    },
    {
        id: 'double_down',
        name: 'DOUBLE FRY',
        type: 'RISK',
        rarity: 'rare',
        icon: 'coin',
        desc: 'Beat your last rarity to double the payout. Miss, and the roll pays nothing.',
        flavor: 'The only way out is through the fryer.',
    },
    {
        id: 'weather_vane',
        name: 'SPICE VANE',
        type: 'SPICE',
        rarity: 'rare',
        icon: 'wxAurora',
        desc: 'Double the chance of catching a seasoning mutation.',
        flavor: 'The seasoning is not random. It is simply negotiating.',
    },
    {
        id: 'hot_hand',
        name: 'HOT WING',
        type: 'CRUMBS',
        rarity: 'rare',
        icon: 'flame',
        desc: 'Hot-streak coin bonuses are doubled.',
        flavor: 'Do not cool down now. Not when you are winning.',
    },
    {
        id: 'overcharge',
        name: 'OVERCOOKER',
        type: 'TEMPO',
        rarity: 'rare',
        icon: 'battery',
        desc: 'Charged rolls charge twice as fast.',
        flavor: 'More voltage than the cabinet can safely hold.',
    },
    {
        id: 'straight_shooter',
        name: 'FRY LINE',
        type: 'PATTERN',
        rarity: 'rare',
        icon: 'slot',
        desc: 'STEPS, STAIRS, STAIRWAY and LADDER rolls pay double coins.',
        flavor: 'Numbers love a straight line. People do not.',
    },
    {
        id: 'bookend',
        name: 'DRUMSTICK END',
        type: 'ORDER',
        rarity: 'rare',
        icon: 'nudge',
        desc: 'After every natural roll, the first and last digit are forced to match.',
        flavor: 'Every number needs a beginning and an end.',
    },
    {
        id: 'storm_chaser',
        name: 'GREASE CHASER',
        type: 'SPICE',
        rarity: 'epic',
        icon: 'wxStorm',
        desc: '×1.5 luck during Grease Thunder, Spice Lights, and Hot Oil Splash.',
        flavor: 'Everyone else runs inside. You brought a bigger basket.',
    },
    {
        id: 'slot_machine',
        name: 'BUCKET MACHINE',
        type: 'ORDER',
        rarity: 'epic',
        icon: 'slot',
        desc: '+1 digit on every roll, up to 12 digits.',
        flavor: 'The reels do not care about your plans.',
    },
    {
        id: 'mutation_magnet',
        name: 'CRUMB MAGNET',
        type: 'SPICE',
        rarity: 'epic',
        icon: 'wxStorm',
        desc: 'Double mutation chance, and every mutation is the strongest its seasoning offers.',
        flavor: 'The seasoning bends toward the stone in your pocket.',
    },
];

export const CARD_BY_ID = new Map(CARDS.map((card) => [card.id, card]));
export const CARD_IDS = new Set(CARD_BY_ID.keys());

export const PACKS = [
    {
        id: 'booster',
        name: 'SNACK BUCKET',
        price: 700,
        size: 5,
        guarantee: 'uncommon',
        desc: 'Five pieces. At least one uncommon.',
        odds: { common: 60, uncommon: 28, rare: 9, epic: 3 },
    },
    {
        id: 'golden',
        name: 'FAMILY BUCKET',
        price: 3200,
        size: 5,
        guarantee: 'rare',
        desc: 'Five pieces. At least one rare.',
        odds: { uncommon: 45, rare: 40, epic: 15 },
    },
];

const REFUND = { common: 40, uncommon: 120, rare: 350, epic: 900 };

export const hasCard = (s, id) => !!s.cards?.equipped?.includes(id);
export const equippedCards = (s) => (s.cards?.equipped ?? []).map((id) => CARD_BY_ID.get(id)).filter(Boolean);

export const cardLuckMult = (s, weather) => hasCard(s, 'storm_chaser') && ['storm', 'aurora', 'meteor'].includes(weather?.id) ? 1.5 : 1;
export const cardMutationScale = (s) => 1 + (hasCard(s, 'weather_vane') ? 1 : 0) + (hasCard(s, 'mutation_magnet') ? 1 : 0);
export const cardForcesBestMutation = (s) => hasCard(s, 'mutation_magnet');
export const cardExtraDigits = (s) => hasCard(s, 'slot_machine') ? 1 : 0;
export const cardRerollsJunk = (s) => hasCard(s, 'second_chance');
export const cardBookends = (s) => hasCard(s, 'bookend');

const pickRarity = (odds, rng) => {
    let roll = rng() * 100;
    for (const [rarity, chance] of Object.entries(odds)) {
        if (roll < chance)
            return rarity;
        roll -= chance;
    }
    return 'common';
};

const pickCard = (rarity, rng) => {
    const pool = CARDS.filter((card) => card.rarity === rarity);
    return pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))] ?? CARDS[0];
};

/** Buy and immediately open a pack. Returns the save plus the full reveal. */
export function openPack(save, packId, rng = Math.random, priceOverride) {
    const pack = PACKS.find((p) => p.id === packId);
    if (!pack)
        return { error: 'UNKNOWN PACK' };
    const price = priceOverride ?? pack.price;
    if (save.coins < price)
        return { error: 'NOT ENOUGH COINS' };
    const owned = new Set(save.cards?.owned ?? []);
    const drawn = [];
    for (let i = 0; i < pack.size; i++)
        drawn.push(pickCard(pickRarity(pack.odds, rng), rng));
    if (pack.guarantee) {
        const needed = RARITY_ORDER.indexOf(pack.guarantee);
        const low = drawn.findIndex((card) => RARITY_ORDER.indexOf(card.rarity) < needed);
        if (low >= 0)
            drawn[low] = pickCard(pack.guarantee, rng);
    }
    let refund = 0;
    const revealed = drawn.map((card) => {
        const duplicate = owned.has(card.id);
        if (duplicate)
            refund += REFUND[card.rarity] ?? 0;
        else
            owned.add(card.id);
        return { ...card, duplicate };
    });
    const equipped = (save.cards?.equipped ?? []).filter((id) => owned.has(id));
    const next = {
        ...save,
        coins: save.coins - price + refund,
        packsOpened: (save.packsOpened ?? 0) + 1,
        cards: { owned: [...owned], equipped },
    };
    return { next, revealed, refund, spent: price, pack, price };
}

/** Toggle a card in one of the two slots. */
export function equipCard(save, id) {
    if (!CARD_IDS.has(id) || !(save.cards?.owned ?? []).includes(id))
        return save;
    const equipped = save.cards?.equipped ?? [];
    if (equipped.includes(id))
        return { ...save, cards: { ...save.cards, equipped: equipped.filter((cardId) => cardId !== id) } };
    if (equipped.length >= CARD_SLOTS)
        return save;
    return { ...save, cards: { ...save.cards, equipped: [...equipped, id] } };
}

export { RARITY_ORDER };
