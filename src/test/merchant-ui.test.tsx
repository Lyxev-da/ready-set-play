import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Merchant } from '../arcade/components/Merchant';
import { PackOpening } from '../arcade/components/PackOpening';
import { CARDS, PACKS } from '../arcade/game/cards';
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
    expect(screen.getByText('SNACK BUCKET')).not.toBeNull();
    expect(screen.getByText('FAMILY BUCKET')).not.toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: /RECIPE BOOK/ }));
    expect(screen.getByText('LUCKY DRUMSTICK')).not.toBeNull();
    expect(screen.getByText('BUCKET MACHINE')).not.toBeNull();
    expect(screen.getAllByText(/LOCKED/).length).toBeGreaterThan(0);
  });

  it('opens on a pack-tearing screen', () => {
    const result = {
      pack: PACKS[0],
      revealed: [{ ...CARDS[0], duplicate: false }],
      refund: 0,
      price: 700,
    };
    render(<PackOpening result={result} line="Go on." onDone={() => {}} />);
    expect(screen.getByText('RIP IT OPEN')).not.toBeNull();
    expect(screen.getByText(/SNACK BUCKET/)).not.toBeNull();
  });
});
