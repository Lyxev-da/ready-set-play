import { describe, expect, it } from 'vitest';
import {
  WEATHERS,
  WEATHER_WINDOW_MS,
  formatClock,
  mutationOdds,
  rollMutation,
  weatherForSlot,
  weatherState,
} from '../arcade/game/weather';

describe('weather', () => {
  it('gives every sky two or three luck mutations', () => {
    expect(WEATHERS.length).toBeGreaterThanOrEqual(6);
    for (const weather of WEATHERS) {
      expect(weather.mutations.length).toBeGreaterThanOrEqual(2);
      expect(weather.mutations.length).toBeLessThanOrEqual(3);
      for (const mutation of weather.mutations) {
        expect(mutation.luck).toBeGreaterThan(1);
        expect(mutation.weight).toBeGreaterThan(0);
      }
      expect(weather.mutationChance).toBeGreaterThan(0);
      expect(weather.mutationChance).toBeLessThan(1);
      expect(weather.weight).toBeGreaterThan(0);
    }
  });

  it('picks the same sky for every player in the same window', () => {
    const slot = 29_876;
    expect(weatherForSlot(slot)).toBe(weatherForSlot(slot));
    const now = slot * WEATHER_WINDOW_MS + 1000;
    const a = weatherState(now);
    const b = weatherState(now);
    expect(a.weather).toBe(b.weather);
    expect(a.slot).toBe(slot);
    expect(a.remainingMs).toBe(WEATHER_WINDOW_MS - 1000);
  });

  it('cycles through the whole sky table over time', () => {
    const seen = new Set<string>();
    for (let slot = 0; slot < 400; slot++) seen.add(weatherForSlot(slot)!.id);
    expect(seen.size).toBe(WEATHERS.length);
  });

  it('forecasts the next three windows', () => {
    const state = weatherState(1_765_000_000_000);
    expect(state.forecast).toHaveLength(3);
    expect(state.forecast[0]!.slot).toBe(state.slot + 1);
    expect(state.forecast[0]!.startsAt).toBe(state.endsAt);
  });

  it('only returns mutations belonging to the current sky', () => {
    for (const weather of WEATHERS) {
      const hit = rollMutation(weather, () => 0);
      expect(hit).not.toBeNull();
      expect(hit?.weatherId).toBe(weather.id);
      expect(weather.mutations.some((m) => m.id === hit?.id)).toBe(true);
      expect(hit?.luck).toBeGreaterThan(1);
    }
  });

  it('can miss the mutation roll', () => {
    for (const weather of WEATHERS)
      expect(rollMutation(weather, () => 0.999999)).toBeNull();
  });

  it('splits the mutation chance across a sky’s mutations', () => {
    for (const weather of WEATHERS) {
      const sum = weather.mutations.reduce((total, m) => total + mutationOdds(weather, m), 0);
      expect(sum).toBeCloseTo(weather.mutationChance, 10);
    }
  });

  it('formats countdowns as m:ss', () => {
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(59_000)).toBe('0:59');
    expect(formatClock(600_000)).toBe('10:00');
  });
});
