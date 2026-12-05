import { describe, expect, it } from 'vitest';
import {
  CARDS,
  cardExtraDigits,
  cardLuckMult,
  cardMutationScale,
  equipCard,
  openPack,
} from '../arcade/game/cards';
import { analyze, toDigits } from '../arcade/game/patterns';
import { applyRoll, fresh } from '../arcade/game/state';

describe('merchant cards', () => {
  it('opens a pack, deducts coins and refunds duplicates', () => {
    const save = { ...fresh('normal'), coins: 5000 };
    const result = openPack(save, 'booster', () => 0);
    expect(result.error).toBeUndefined();
    expect(result.revealed).toHaveLength(3);
    expect(result.next.cards.owned).toHaveLength(2);
    expect(result.refund).toBeGreaterThan(0);
    expect(result.next.coins).toBe(5000 - 600 + (result.refund ?? 0));
    expect(result.next.packsOpened).toBe(1);
  });

  it('refuses a pack the player cannot afford', () => {
    const save = { ...fresh('normal'), coins: 0 };
    expect(openPack(save, 'booster').error).toBe('NOT ENOUGH COINS');
  });

  it('equips at most two cards and toggles them off', () => {
    const owned = CARDS.slice(0, 3).map((card) => card.id);
    let save = { ...fresh('normal'), cards: { owned, equipped: [] as string[] } };
    save = equipCard(save, owned[0]!);
    save = equipCard(save, owned[1]!);
    expect(save.cards.equipped).toEqual([owned[0], owned[1]]);
    const full = equipCard(save, owned[2]!);
    expect(full).toBe(save);
    save = equipCard(save, owned[0]!);
    expect(save.cards.equipped).toEqual([owned[1]]);
  });

  it('exposes the roll modifiers each card provides', () => {
    let save = {
      ...fresh('normal'),
      cards: { owned: ['storm_chaser', 'weather_vane', 'slot_machine'], equipped: ['storm_chaser', 'weather_vane'] },
    };
    expect(cardLuckMult(save, { id: 'storm' })).toBe(1.5);
    expect(cardLuckMult(save, { id: 'rain' })).toBe(1);
    expect(cardMutationScale(save)).toBe(2);
    save = { ...save, cards: { ...save.cards, equipped: ['slot_machine'] } };
    expect(cardExtraDigits(save)).toBe(1);
  });

  it('boosts a payout when Lucky Seven is equipped', () => {
    const a = analyze(toDigits('7777'));
    const base = applyRoll(fresh('normal'), a, false);
    const carded = applyRoll({
      ...fresh('normal'),
      cards: { owned: ['lucky_seven'], equipped: ['lucky_seven'] },
    }, a, false);
    expect(carded.next.coins).toBeGreaterThan(base.next.coins);
  });

  it('lets Double Down zero a roll that misses the last rarity', () => {
    const save = {
      ...fresh('normal'),
      recent: [{ digits: '9999', rarity: 1e12, tier: 11, at: 1 }],
      cards: { owned: ['double_down'], equipped: ['double_down'] },
    };
    const result = applyRoll(save, analyze(toDigits('4738')), false);
    expect(result.next.coins).toBe(save.coins);
    expect(result.news.notes).toContain('DOUBLE DOWN: NO PAYOUT');
  });
});
