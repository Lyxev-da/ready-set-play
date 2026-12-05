/**
 * Merchant cards.
 *
 * Two slots, twelve cards, and a small pack economy. Cards deliberately change
 * rules (rerolls, mutations, charge, risk) instead of only adding flat luck.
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
        name: 'LUCKY SEVEN',
        rarity: 'common',
        icon: 'star',
        desc: 'Every roll containing a 7 pays +60% coins.',
    },
    {
        id: 'odd_ball',
        name: 'ODD BALL',
        rarity: 'common',
        icon: 'die',
        desc: 'All-odd numbers pay +75% coins.',
    },
    {
        id: 'mirror_mirror',
        name: 'MIRROR MIRROR',
        rarity: 'common',
        icon: 'trophy',
        desc: 'Palindrome numbers pay triple coins.',
    },
    {
        id: 'second_chance',
        name: 'SECOND CHANCE',
        rarity: 'uncommon',
        icon: 'gift',
        desc: 'If a natural roll finds no pattern, draw a second number and keep the better one.',
    },
    {
        id: 'collector',
        name: 'COLLECTOR',
        rarity: 'uncommon',
        icon: 'book',
        desc: 'Each unique digit in the roll adds +12% coins.',
    },
    {
        id: 'nudge_drip',
        name: 'NUDGE DRIP',
        rarity: 'uncommon',
        icon: 'nudge',
        desc: 'Every roll has a 20% chance to bank an extra lucky nudge.',
    },
    {
        id: 'double_down',
        name: 'DOUBLE DOWN',
        rarity: 'rare',
        icon: 'coin',
        desc: 'Beat your last rarity to double the payout. Miss, and the roll pays nothing.',
    },
    {
        id: 'weather_vane',
        name: 'WEATHER VANE',
        rarity: 'rare',
        icon: 'wxAurora',
        desc: 'Double the chance of catching a sky mutation.',
    },
    {
        id: 'hot_hand',
        name: 'HOT HAND',
        rarity: 'rare',
        icon: 'flame',
        desc: 'Hot-streak coin bonuses are doubled.',
    },
    {
        id: 'overcharge',
        name: 'OVERCHARGE',
        rarity: 'rare',
        icon: 'battery',
        desc: 'Charged rolls charge twice as fast.',
    },
    {
        id: 'storm_chaser',
        name: 'STORM CHASER',
        rarity: 'epic',
        icon: 'wxStorm',
        desc: '×1.5 luck during Thunderstorm, Aurora, and Meteor Shower.',
    },
    {
        id: 'slot_machine',
        name: 'SLOT MACHINE',
        rarity: 'epic',
        icon: 'slot',
        desc: '+1 digit on every roll, up to 12 digits.',
    },
];

export const CARD_BY_ID = new Map(CARDS.map((card) => [card.id, card]));
export const CARD_IDS = new Set(CARD_BY_ID.keys());

export const PACKS = [
    {
        id: 'booster',
        name: 'BOOSTER PACK',
        price: 600,
        size: 3,
        guarantee: 'uncommon',
        desc: 'Three cards. At least one uncommon.',
        odds: { common: 55, uncommon: 30, rare: 12, epic: 3 },
    },
    {
        id: 'golden',
        name: 'GOLDEN PACK',
        price: 3000,
        size: 3,
        guarantee: 'rare',
        desc: 'Three cards. At least one rare.',
        odds: { uncommon: 45, rare: 40, epic: 15 },
    },
];

const REFUND = { common: 40, uncommon: 120, rare: 350, epic: 900 };

export const hasCard = (s, id) => !!s.cards?.equipped?.includes(id);
export const equippedCards = (s) => (s.cards?.equipped ?? []).map((id) => CARD_BY_ID.get(id)).filter(Boolean);

export const cardLuckMult = (s, weather) => hasCard(s, 'storm_chaser') && ['storm', 'aurora', 'meteor'].includes(weather?.id) ? 1.5 : 1;
export const cardMutationScale = (s) => hasCard(s, 'weather_vane') ? 2 : 1;
export const cardExtraDigits = (s) => hasCard(s, 'slot_machine') ? 1 : 0;
export const cardRerollsJunk = (s) => hasCard(s, 'second_chance');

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

/** Buy and immediately open a pack. Returns the committed-level save plus the reveal. */
export function openPack(save, packId, rng = Math.random) {
    const pack = PACKS.find((p) => p.id === packId);
    if (!pack)
        return { error: 'UNKNOWN PACK' };
    if (save.coins < pack.price)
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
        coins: save.coins - pack.price + refund,
        packsOpened: (save.packsOpened ?? 0) + 1,
        cards: { owned: [...owned], equipped },
    };
    return { next, revealed, refund, spent: pack.price, pack };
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
