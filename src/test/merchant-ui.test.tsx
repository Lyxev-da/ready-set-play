import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Merchant } from '../arcade/components/Merchant';
import { fresh } from '../arcade/game/state';

afterEach(cleanup);

describe('merchant UI', () => {
  it('shows packs and the card loadout', () => {
    const save = { ...fresh('normal'), coins: 5000 };
    render(
      <Merchant
        save={save}
        onClose={() => {}}
        onBuyPack={() => ({ error: 'TEST' })}
        onEquipCard={() => {}}
      />,
    );
    expect(screen.getByText('BOOSTER PACK')).not.toBeNull();
    expect(screen.getByText('GOLDEN PACK')).not.toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: /CARDS/ }));
    expect(screen.getByText('LUCKY SEVEN')).not.toBeNull();
    expect(screen.getByText('SLOT MACHINE')).not.toBeNull();
    expect(screen.getAllByText(/LOCKED/).length).toBeGreaterThan(0);
  });
});
