import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { sfx } from '../game/sfx';
import { fmt } from '../game/format';
import { FlipCard } from './GameCard';
import { PackArt } from './PackArt';
import { PixelIcon } from './PixelIcon';

const RARITY_HEAT = { common: '', uncommon: 'is-warm', rare: 'is-hot', epic: 'is-blazing' };

/** Full-screen tear-open and card-flip sequence. */
export function PackOpening({ result, line, onDone }) {
    const [phase, setPhase] = useState('pack');
    const [flipped, setFlipped] = useState(() => result.revealed.map(() => false));
    const [revealingAll, setRevealingAll] = useState(false);
    const [heat, setHeat] = useState('');
    const timers = useRef([]);
    const all = flipped.every(Boolean);

    useEffect(() => () => {
        timers.current.forEach((id) => window.clearTimeout(id));
    }, []);

    const later = (fn, ms) => {
        const id = window.setTimeout(fn, ms);
        timers.current.push(id);
    };

    const tear = () => {
        sfx.packRip();
        setPhase('tear');
        later(() => setPhase('cards'), 460);
    };

    const flip = (index) => {
        if (flipped[index])
            return;
        const card = result.revealed[index];
        setFlipped((list) => list.map((v, i) => (i === index ? true : v)));
        sfx.cardFlip();
        later(() => sfx.cardReveal(card.rarity), 130);
        if (card.rarity === 'rare' || card.rarity === 'epic') {
            setHeat(RARITY_HEAT[card.rarity]);
            later(() => setHeat(''), 760);
        }
    };

    const revealAll = () => {
        if (revealingAll)
            return;
        setRevealingAll(true);
        result.revealed.forEach((_, i) => later(() => flip(i), i * 170));
    };

    return (<div className={`pack-opening ${heat}`} role="dialog" aria-modal="true" aria-label="Pack opening">
      {phase !== 'cards' && (<div className={`pack-tear-stage${phase === 'tear' ? ' is-tearing' : ''}`}>
          <p className="trader-line">“{line}”</p>
          <button type="button" className="pack-tear-button" onClick={tear} disabled={phase === 'tear'} aria-label={`Tear open ${result.pack.name}`}>
            <span className="pack-tear-art"><PackArt pack={result.pack}/></span>
            <span className="pack-tear-label">{phase === 'tear' ? 'TEARING…' : 'TEAR IT OPEN'}</span>
          </button>
          <p className="pack-tear-sub">{result.pack.name} · {result.pack.size} CARDS · {fmt(result.price ?? result.pack.price)} COINS</p>
        </div>)}

      {phase === 'cards' && (<div className="pack-deal-stage">
          <div className="pack-deal-head">
            <p className="merchant-eyebrow">THE MERCHANT WATCHES</p>
            <h2>{result.pack.name}</h2>
            <p>{all ? 'That is the lot. Take them before I change my mind.' : 'Turn them over. One at a time.'}</p>
          </div>
          <div className={`pack-row count-${result.revealed.length}`}>
            {result.revealed.map((card, i) => (<div key={`${card.id}-${i}`} className="pack-slot" style={{ '--rot': `${(i - (result.revealed.length - 1) / 2) * 3}deg`, '--i': i }}>
                <FlipCard card={card} flipped={flipped[i]} onFlip={() => flip(i)}/>
              </div>))}
          </div>
          <div className="pack-actions">
            {!all && (<Button variant="arcade" size="arcade" type="button" className="btn btn-sm" onClick={revealAll} disabled={revealingAll}>
                {revealingAll ? 'REVEALING…' : 'REVEAL ALL'}
              </Button>)}
            {all && (<>
                <p className="pack-result-line">
                  {result.refund > 0 ? (<><PixelIcon name="coin" size={2}/> DUPLICATES REFUNDED +{fmt(result.refund)}</>) : ('NO DUPLICATES. A CLEAN PULL.')}
                </p>
                <Button variant="arcade" size="arcade" type="button" className="btn btn-gold" onClick={onDone}>
                  TAKE THEM
                </Button>
              </>)}
          </div>
        </div>)}
      <span className="pack-flash" aria-hidden="true"/>
    </div>);
}
