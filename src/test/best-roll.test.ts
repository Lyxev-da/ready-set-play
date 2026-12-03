import { describe, expect, it } from 'vitest';
import { bestVerifiedRoll, infinityRoll, isRollNumber } from '../arcade/game/patterns';
import { applyRoll, fresh, sanitizeSave } from '../arcade/game/state';
import { fmtRarity } from '../arcade/game/format';

describe('Best-number roll', () => {
  it('rolls the previously verified twelve-digit number at Omega rarity', () => {
    const result = bestVerifiedRoll();
    expect(result.digits.join('')).toBe('177771177771');
    expect(result.rarity).toBe(8.5929984e23);
    expect(result.tier).toBe(11);
  });
  it('creates twelve infinity digits with an infinity rarity display', () => {
    const result = infinityRoll();
    expect(result.digits.join('')).toBe('∞∞∞∞∞∞∞∞∞∞∞∞');
    expect(fmtRarity(result.rarity)).toBe('∞');
  });
  it('preserves the infinity result through saved progress', () => {
    const { next } = applyRoll(fresh('normal'), infinityRoll(), false);
    const restored = sanitizeSave(JSON.parse(JSON.stringify(next)), 'normal');
    expect(restored.best[0]?.digits).toBe('∞∞∞∞∞∞∞∞∞∞∞∞');
    expect(restored.best[0]?.rarity).toBe(1e30);
  });
  it('accepts the exact infinity number for leaderboard records, not mixed glyphs', () => {
    expect(isRollNumber('∞∞∞∞∞∞∞∞∞∞∞∞')).toBe(true);
    expect(isRollNumber('∞777')).toBe(false);
    expect(isRollNumber('∞∞∞∞')).toBe(false);
  });
});