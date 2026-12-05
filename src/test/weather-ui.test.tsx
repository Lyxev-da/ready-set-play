import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { Hud } from '../arcade/components/Hud';
import { Panel } from '../arcade/components/Panel';
import { fresh } from '../arcade/game/state';

afterEach(cleanup);

describe('weather UI', () => {
  it('shows the live sky chip in the HUD', () => {
    render(
      <Hud
        save={fresh('normal')}
        accountName="GUEST"
        isAdmin={false}
        onGift={() => {}}
        onMute={() => {}}
        onMode={() => {}}
        onSky={() => {}}
      />,
    );
    expect(screen.getByRole('button', { name: /Weather:/ })).not.toBeNull();
  });

  it('shows the current mutations and no forecast in the SKY tab', () => {
    const save = fresh('normal');
    render(
      <Panel
        save={save}
        tab="sky"
        open
        account={null}
        isAdmin={false}
        saveNotice=""
        onTab={() => {}}
        onClose={() => {}}
        onBuy={() => {}}
        onEvolve={() => {}}
        onClaim={() => {}}
        onSwitchMode={() => {}}
        onExportSave={() => {}}
        onImportSave={() => {}}
        onMute={() => {}}
        onToggleFx={() => {}}
        onAdminAction={() => {}}
        forced={null}
        forceNote=""
        onForce={() => {}}
      />,
    );
    expect(screen.getByText('CURRENT SKY')).not.toBeNull();
    expect(screen.getByText(/MUTATIONS/)).not.toBeNull();
    expect(screen.queryByText(/FORECAST/)).toBeNull();
    expect(screen.getByText(/% MUTATION CHANCE\./)).not.toBeNull();
  });
});
