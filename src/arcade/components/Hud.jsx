import { Button } from '@/components/ui/button';
import { dailyReady } from '../game/state';
import { useCountUp } from '../game/useCountUp';
import { fmt, fmtShort } from '../game/format';
import { formatClock, useWeather } from '../game/weather';
import { PixelIcon } from './PixelIcon';
import { Txt } from './Txt';
export function Hud({ save, accountName, isAdmin, onGift, onMute, onMode, onSky }) {
    const hard = save.mode === 'hardcore';
    const coins = useCountUp(save.coins, 450);
    const gift = dailyReady(save);
    return (<header className="hud">
      <h1 className="logo" aria-label="Ready, Set, Fry">
        <span className="logo-sm" aria-hidden="true">
          READY, SET,
        </span>
        <span className="logo-lg" aria-hidden="true">
          FRY
        </span>
      </h1>

      <div className="hud-right">
        <Button variant="arcade" size="arcade" type="button" className={`btn btn-sm profile-chip${isAdmin ? ' is-admin' : ''}${accountName === 'GUEST' ? ' is-guest' : ''}`} onClick={onMode} title="Player profile. Open the mode select screen." aria-label={`${accountName === 'GUEST' ? 'Playing as guest' : `Signed in as ${accountName}`}. Open the mode select screen.`}>
          <PixelIcon name={isAdmin ? 'skull' : 'user'} size={2}/>
          <span>{accountName.toUpperCase()}</span>
        </Button>

        <Button variant="arcade" size="arcade" type="button" className={`btn btn-sm mode-chip${hard ? ' is-hard' : ''}`} onClick={onMode} aria-label={`${hard ? 'Extra Crispy' : 'Classic Cut'} mode. Open the mode select screen.`} title={`${hard ? 'Extra Crispy' : 'Classic Cut'} mode · change mode`}>
          <PixelIcon name={hard ? 'skull' : 'star'} size={2}/>
          <span>{hard ? 'EXTRA CRISPY' : 'CLASSIC CUT'}</span>
        </Button>

        <WeatherChip onOpen={onSky}/>

        <div className="stat" role="img" aria-label={`${fmt(save.coins)} coins`}>
          <PixelIcon name="coin" size={2}/>
          <span>{fmtShort(coins)}</span>
        </div>

        {gift ? (<Button variant="arcade" size="arcade" type="button" className="btn btn-sm btn-gold gift-btn" onClick={onGift} aria-label="Claim your daily gift">
            <PixelIcon name="gift" size={2}/>
            <span>GIFT</span>
          </Button>) : (<div className="stat stat-streak" role="img" aria-label={`Gift streak: ${save.daily.streak} day${save.daily.streak === 1 ? '' : 's'}. Come back tomorrow for the next one.`} title="Daily gift streak. Come back tomorrow.">
            <PixelIcon name="flame" size={2}/>
            <span>{save.daily.streak}</span>
          </div>)}

        <Button variant="arcade" size="arcade" type="button" className="btn btn-sm btn-icon" onClick={onMute} aria-label={save.muted ? 'Turn sound on' : 'Turn sound off'}>
          <PixelIcon name={save.muted ? 'soundOff' : 'soundOn'} size={2}/>
        </Button>
      </div>
    </header>);
}
/** Live sky chip: icon, name and a countdown to the next shift. */
function WeatherChip({ onOpen }) {
    const wx = useWeather();
    const w = wx.weather;
    const clock = wx.overridden ? 'DEV' : formatClock(wx.remainingMs);
    const chance = Math.round(w.mutationChance * 100);
    const timing = wx.overridden ? 'locked by the admin panel' : `shifts in ${clock}`;
    return (<Button variant="arcade" size="arcade" type="button" className={`btn btn-sm weather-chip wx-${w.kind}${!wx.overridden && wx.remainingMs <= 60_000 ? ' is-soon' : ''}`} onClick={onOpen} title={`${w.name} · ${chance}% mutation chance · ${timing}`} aria-label={`Weather: ${w.name}. ${chance}% mutation chance. ${timing}. Open the sky panel.`}>
      <PixelIcon name={w.icon} size={2}/>
      <span className="weather-chip-name">{w.name}</span>
      <b className="weather-chip-time">{clock}</b>
    </Button>);
}
export function Toasts({ toasts, onPick }) {
    return (<div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (<Button variant="arcade" size="arcade" key={t.id} type="button" className={`toast toast-${t.kind}${t.grade != null ? ` t-${t.grade}` : ''}`} onClick={() => onPick(t)}>
          <b>{t.title}</b>
          <span>
            <Txt>{t.text}</Txt>
          </span>
        </Button>))}
    </div>);
}
