import { Button } from '@/components/ui/button';
import { AccountPanel } from '../AccountPanel';
import { useEffect, useMemo, useRef } from 'react';
import { Fx } from '../game/fx';
import { loadProfile, hasProfile, } from '../game/accounts';
import { fmt, fmtShort } from '../game/format';
import { TIERS } from '../game/patterns';
import { formatClock, useWeather } from '../game/weather';
import { PixelIcon } from './PixelIcon';
import { Txt } from './Txt';
import { WeatherLayer } from './WeatherLayer';
const INFO = {
    normal: {
        mode: 'normal',
        name: 'CLASSIC CUT',
        eyebrow: 'THE FULL MENU',
        desc: 'Everything on the menu. Stack luck, crumbs and faster baskets, then chase the rarer tiers.',
        plate: 'mat-2',
        rules: [
            { ok: true, text: 'Loaded dice, lucky nudges, streaks and crumb boosts' },
            { ok: true, text: 'Daily ×2 batter charm' },
            { ok: true, text: 'Auto-fryer and extra tray slots' },
            { ok: true, text: 'Time-based seasonings and crispy mutations' },
            { ok: true, text: `All 26 patterns and ${TIERS.length} tiers` },
        ],
    },
    hardcore: {
        mode: 'hardcore',
        name: 'EXTRA CRISPY',
        eyebrow: 'PURE HEAT',
        desc: 'Nothing on the menu boosts your odds. Luck is sealed at ×1.00 — only the seasoning can bend the dice.',
        plate: 'mat-5',
        rules: [
            { ok: false, text: 'No luck upgrades' },
            { ok: false, text: 'No charms or charge bonuses' },
            { ok: false, text: 'No crumb or speed boosts' },
            { ok: true, text: 'Only tray slots and auto-fryer for sale' },
            { ok: true, text: 'Seasoning mutations can still strike' },
        ],
    },
};
const ORDER = ['normal', 'hardcore'];
export function StartScreen({ account, onAuthChanged, onPick }) {
    const root = useRef(null);
    const back = useRef(null);
    const front = useRef(null);
    const saves = useMemo(() => ({ saves: { normal: loadProfile(account, 'normal'), hardcore: loadProfile(account, 'hardcore') }, made: { normal: hasProfile(account, 'normal'), hardcore: hasProfile(account, 'hardcore') } }), [account]);
    useEffect(() => {
        const el = root.current;
        const b = back.current;
        const f = front.current;
        if (!el || !b || !f)
            return;
        const fx = new Fx(b, f);
        fx.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const measure = () => {
            const r = el.getBoundingClientRect();
            fx.resize(r.width, r.height, r.width < 640 ? 3 : 4);
            fx.setCenter(0.5, 0.46);
        };
        const ro = new ResizeObserver(measure);
        ro.observe(el);
        measure();
        fx.setLight('#ffa94d', 0.34, 0.22);
        fx.setRain(true, '#9b7b57');
        fx.start();
        return () => {
            ro.disconnect();
            fx.stop();
        };
    }, []);
    return (<div className="start" ref={root}>
      <canvas ref={back} className="fx-canvas" aria-hidden="true"/>
      <div className="start-scrim" aria-hidden="true"/>
      <WeatherLayer/>
      <div className="start-inner">
        <AccountPanel account={account} onAuthChanged={onAuthChanged}/>
        <header className="start-head">
          <h1 className="logo start-logo" aria-label="Ready, Set, Fry">
            <span className="logo-sm" aria-hidden="true">
              READY, SET,
            </span>
            <span className="logo-lg" aria-hidden="true">
              FRY
            </span>
          </h1>
          <p className="start-title">CHOOSE YOUR ORDER</p>
          <p className="start-sub">
            Roll a basket. Every pattern hiding in the digits stacks the batter. Decide how crispy you want it.
          </p>
          <StartWeather/>
        </header>

        <div className="modes">
          {ORDER.map((m) => (<ModeCard key={m} info={INFO[m]} save={saves.saves[m]} made={saves.made[m]} onPick={onPick}/>))}
        </div>

        <p className="start-foot">
          <PixelIcon name="coin" size={2}/> Progress stays separate per basket and is saved on this device. Local players can rank their best order on the global leaderboard. Guests can still play.
        </p>
      </div>
      <canvas ref={front} className="fx-canvas fx-front" aria-hidden="true"/>
    </div>);
}
/** Compact live sky line under the title. */
function StartWeather() {
    const wx = useWeather();
    const w = wx.weather;
    return (<p className={`start-weather wx-${w.kind}`} aria-label={`Current weather: ${w.name}. ${Math.round(w.mutationChance * 100)}% mutation chance. Next shift in ${formatClock(wx.remainingMs)}.`}>
      <PixelIcon name={w.icon} size={2}/>
      <b>{w.name}</b>
      <span>{Math.round(w.mutationChance * 100)}% MUTATION</span>
      <i>{wx.overridden ? 'DEV WEATHER LOCKED' : `NEXT SHIFT ${formatClock(wx.remainingMs)}`}</i>
    </p>);
}
function ModeCard({ info, save, made, onPick, }) {
    const hard = info.mode === 'hardcore';
    const started = made && save.rolls > 0;
    const best = save.best[0];
    const tiers = save.tiers.filter((c) => c > 0).length;
    const icon = hard ? 'skull' : 'star';
    return (<article className={`mode-card${hard ? ' is-hardcore' : ''}`} aria-labelledby={`mode-${info.mode}`}>
      <div className="mode-top">
        <span className={`mode-plate ${info.plate}`} id={`mode-${info.mode}`}>
          {info.name}
        </span>
        <span className="mode-icon" aria-hidden="true">
          <PixelIcon name={icon} size={3}/>
        </span>
      </div>
      <p className="mode-eyebrow">{info.eyebrow}</p>
      <p className="mode-desc">
        <Txt>{info.desc}</Txt>
      </p>

      <ul className="mode-rules">
        {info.rules.map((r) => (<li key={r.text} className={r.ok ? 'is-yes' : 'is-no'}>
            <PixelIcon name={r.ok ? 'check' : 'close'} size={2}/>
            <span>{r.text}</span>
          </li>))}
      </ul>

      <div className="mode-save">
        {started ? (<>
            <span>
              <b>{fmtShort(save.rolls)}</b> ROLLS
            </span>
            <span>
              <b>{best ? `×${fmt(best.rarity)}` : '—'}</b> BEST
            </span>
            <span>
              <b>
                {tiers}/{TIERS.length}
              </b>{' '}
              TIERS
            </span>
          </>) : (<span className="mode-fresh">{hard ? 'A FRESH CHASE' : 'A FRESH SAVE'}</span>)}
      </div>

      <Button variant="arcade" size="arcade" type="button" className={`btn mode-cta ${hard ? 'btn-red' : 'btn-gold'}`} onClick={() => onPick(info.mode)} aria-label={`${started ? 'Continue' : 'Start'} ${info.name} mode`}>
        <PixelIcon name={icon} size={2}/>
        {started ? 'CONTINUE' : 'START RUN'}
      </Button>
    </article>);
}
