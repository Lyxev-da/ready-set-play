import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Hud } from '../arcade/components/Hud';
import { Panel } from '../arcade/components/Panel';
import { fresh } from '../arcade/game/state';
import { setWeatherOverride } from '../arcade/game/weather';

afterEach(() => {
  cleanup();
  setWeatherOverride(null);
});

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
        forcedMutation={null}
        mutationNote=""
        onForceMutation={() => {}}
      />,
    );
    expect(screen.getByText('CURRENT SKY')).not.toBeNull();
    expect(screen.getByText(/MUTATIONS/)).not.toBeNull();
    expect(screen.queryByText(/FORECAST/)).toBeNull();
    expect(screen.getByText(/% MUTATION CHANCE\./)).not.toBeNull();
  });

  it('lets an admin lock Hot Oil Splash and arm Deep Fryer for the next roll', () => {
    const onForceMutation = vi.fn();
    render(
      <Panel
        save={fresh('normal')}
        tab="admin"
        open
        account={{ id: 'admin-test', name: 'zzzk', role: 'admin', createdAt: 1 }}
        isAdmin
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
        forcedMutation={null}
        mutationNote=""
        onForceMutation={onForceMutation}
      />,
    );
    fireEvent.change(screen.getByLabelText('Admin weather'), { target: { value: 'meteor' } });
    fireEvent.change(screen.getByLabelText('Admin next roll mutation'), { target: { value: 'extinction' } });
    fireEvent.click(screen.getByRole('button', { name: 'ARM NEXT ROLL' }));
    expect(onForceMutation).toHaveBeenCalledWith('meteor', 'extinction');
    expect(screen.getByText('DEEP FRYER', { exact: true })).not.toBeNull();
    expect(screen.getByText('×12 LUCK', { exact: true })).not.toBeNull();
  });
});
