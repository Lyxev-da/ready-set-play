import { afterEach, describe, expect, it } from 'vitest';
import {
  WEATHERS,
  WEATHER_WINDOW_MS,
  currentWeather,
  formatClock,
  mutationById,
  mutationOdds,
  rollMutation,
  setWeatherOverride,
  weatherForSlot,
  weatherState,
} from '../arcade/game/weather';

afterEach(() => setWeatherOverride(null));

describe('weather', () => {
  it('shifts the sky every five minutes', () => {
    expect(WEATHER_WINDOW_MS).toBe(5 * 60 * 1000);
  });

  it('has fifteen skies, each with two or three luck mutations and a skin', () => {
    expect(WEATHERS).toHaveLength(15);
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
      expect(weather.skin.length).toBeGreaterThan(0);
    }
  });

  it('makes stronger skies rarer and weaker skies more common', () => {
    const byChance = [...WEATHERS].sort((a, b) => b.weight - a.weight);
    for (let i = 1; i < byChance.length; i++) {
      const previous = Math.max(...byChance[i - 1]!.mutations.map((m) => m.luck));
      const current = Math.max(...byChance[i]!.mutations.map((m) => m.luck));
      expect(current).toBeGreaterThan(previous);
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
    for (let slot = 0; slot < 3000; slot++) seen.add(weatherForSlot(slot)!.id);
    expect(seen.size).toBe(WEATHERS.length);
  });

  it('does not publish a forecast', () => {
    const state = weatherState(1_765_000_000_000);
    expect(state).not.toHaveProperty('forecast');
  });

  it('only returns mutations belonging to the current sky', () => {
    for (const weather of WEATHERS) {
      const hit = rollMutation(weather, () => 0);
      expect(hit).not.toBeNull();
      expect(hit?.weatherId).toBe(weather.id);
      expect(hit?.skin).toBe(mutationById(weather, hit!.id)?.skin);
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

  it('locks every weather reader to the admin-selected sky until cleared', () => {
    setWeatherOverride('supernova');
    expect(weatherState(1_765_000_000_000).weather!.id).toBe('supernova');
    expect(weatherState(1_765_000_000_000).overridden).toBe(true);
    expect(currentWeather(1_765_000_000_000)!.id).toBe('supernova');
    setWeatherOverride(null);
    expect(weatherState(1_765_000_000_000).overridden).toBe(false);
    expect(currentWeather(1_765_000_000_000)!.id).toBe(weatherForSlot(weatherState(1_765_000_000_000).slot)!.id);
  });

  it('resolves the exact admin-selected mutation with its full luck multiplier', () => {
    const weather = WEATHERS.find((w) => w.id === 'supernova')!;
    const mutation = mutationById(weather, 'bigbang');
    expect(mutation?.name).toBe('BIG BANG');
    expect(mutation?.luck).toBe(20);
    expect(mutation?.weatherId).toBe('supernova');
    expect(mutationById(weather, 'redeclipse')).toBeNull();
  });

  it('gives every mutation its own pixel effect and palette', () => {
    const skins = new Set<string>();
    let count = 0;
    for (const weather of WEATHERS) {
      for (const mutation of weather.mutations) {
        const decorated = mutationById(weather, mutation.id)!;
        expect(decorated.skin).toBe(mutation.id);
        expect(skins.has(decorated.skin)).toBe(false);
        expect(decorated.fx.length).toBeGreaterThan(0);
        expect(decorated.palette.length).toBeGreaterThanOrEqual(3);
        expect(decorated.accent).toBe(decorated.palette[0]);
        expect(decorated.accent2).toBe(decorated.palette[1]);
        expect(decorated.accent).toMatch(/^#[0-9a-f]{6}$/i);
        expect(decorated.accent2).toMatch(/^#[0-9a-f]{6}$/i);
        skins.add(decorated.skin);
        count++;
      }
    }
    expect(count).toBe(44);
    expect(skins.size).toBe(44);
  });

  it('formats countdowns as m:ss', () => {
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(59_000)).toBe('0:59');
    expect(formatClock(600_000)).toBe('10:00');
  });
});
