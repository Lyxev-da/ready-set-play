import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { CARDS, CARD_SLOTS, PACKS, RARITY_LABEL, equippedCards } from '../game/cards';
import { fmt } from '../game/format';
import { sfx } from '../game/sfx';
import { CardArt } from './CardArt';
import { GameCard } from './GameCard';
import { PackArt } from './PackArt';
import { PackOpening } from './PackOpening';
import { PixelIcon } from './PixelIcon';
import { TraderPortrait } from './TraderPortrait';

const GREETING = 'I sell buckets of possibility. You bring the coins.';
const TALK = [
    'Every bucket is a little funeral for a coin.',
    'The pieces are not alive. That does not mean they are safe.',
    'I do not gamble. I simply know which way the oil leans.',
    'A rare piece is just a common one that learned to bite.',
    'Two pockets. That is the whole philosophy.',
    'The house always wins. I am not the house.',
    'Extra crispy is not a texture. It is a threat.',
];
const RARITY_ORDER = ['common', 'uncommon', 'rare', 'epic'];
const PULL_LINE = {
    common: 'Batter and hope. The usual.',
    uncommon: 'Something with a bit of crunch in there.',
    rare: 'Ah. I was hoping you would not notice that piece.',
    epic: 'Put that somewhere safe. It spits hot oil.',
};

const dayIndex = () => Math.floor(Date.now() / 86_400_000);

export function Merchant({ save, onClose, onBuyPack, onEquipCard }) {
    const [tab, setTab] = useState('stock');
    const [reveal, setReveal] = useState(null);
    const [note, setNote] = useState('');
    const [line, setLine] = useState(GREETING);
    const [talk, setTalk] = useState(0);
    const owned = new Set(save.cards?.owned ?? []);
    const equipped = save.cards?.equipped ?? [];
    const day = dayIndex();
    const deal = PACKS[day % PACKS.length];
    const dealPrice = Math.round(deal.price * 0.75);

    const buy = (pack, price) => {
        const result = onBuyPack(pack.id, price);
        if (result.error) {
            setNote(result.error);
            setLine('Your pockets are quiet. Come back when they jingle.');
            return;
        }
        setNote('');
        setLine('Go on. Rip the lid off.');
        setReveal(result);
    };
    const finishReveal = () => {
        const best = reveal?.revealed.reduce((top, card) => RARITY_ORDER.indexOf(card.rarity) > RARITY_ORDER.indexOf(top.rarity) ? card : top, reveal.revealed[0]);
        const dupes = reveal?.revealed.filter((card) => card.duplicate).length ?? 0;
        if (dupes === reveal?.revealed.length)
            setLine('You already own all of those. I will weigh the spares for scrap.');
        else if (best)
            setLine(PULL_LINE[best.rarity]);
        else
            setLine(GREETING);
        setReveal(null);
    };
    const equip = (card) => {
        if (!owned.has(card.id)) {
            setLine('That one is not in your recipe book yet.');
            return;
        }
        if (equipped.length >= CARD_SLOTS && !equipped.includes(card.id)) {
            setNote('TWO POCKETS FULL. UNEQUIP A CARD FIRST.');
            setLine('Two pockets, friend. Not three.');
            return;
        }
        setNote('');
        setLine(equipped.includes(card.id) ? 'Back in the recipe book, then.' : 'Wear it well. It may wear you back.');
        onEquipCard(card.id);
    };

    return (<section className="merchant" aria-label="The merchant">
      <div className="merchant-counter">
        <div className="merchant-trader">
          <button type="button" className="trader-frame" onClick={() => { setTalk((t) => t + 1); setLine(TALK[talk % TALK.length]); sfx.ui(); }} aria-label="Talk to Madame Null">
            <TraderPortrait/>
            <i className="trader-lamp" aria-hidden="true"/>
          </button>
          <div className="trader-name">
            <b>CAPTAIN CRUMB</b>
            <span>FRYER OF IMPOSSIBLE ODDS</span>
            <i>CLICK TO TALK</i>
          </div>
        </div>

        <div className="trader-bubble" role="status">
          <p>{line}</p>
          <i aria-hidden="true"/>
        </div>

        <div className="merchant-wallet" aria-label={`${fmt(save.coins)} coins`}>
          <PixelIcon name="coin" size={2}/>
          <b>{fmt(save.coins)}</b>
        </div>
        <Button variant="arcade" size="arcade" type="button" className="btn btn-sm merchant-close" onClick={onClose} aria-label="Leave the merchant">
          <PixelIcon name="close" size={2}/>
        </Button>
      </div>

      <div className="merchant-slots" aria-label="Equipped cards">
        {Array.from({ length: CARD_SLOTS }, (_, i) => {
            const card = CARDS.find((c) => c.id === equipped[i]);
            return (<button key={i} type="button" className={`loadout-slot${card ? ` rar-${card.rarity}` : ''}`} onClick={card ? () => equip(card) : undefined} disabled={!card} aria-label={card ? `Unequip ${card.name}` : `Empty card slot ${i + 1}`}>
              <span className="loadout-index">{i === 0 ? 'I' : 'II'}</span>
              {card ? (<>
                  <span className="loadout-art"><CardArt id={card.id}/></span>
                  <span className="loadout-info">
                    <b>{card.name}</b>
                    <small>{card.type} · {RARITY_LABEL[card.rarity]}</small>
                  </span>
                  <PixelIcon name="close" size={2}/>
                </>) : (<span className="loadout-empty">EMPTY SLOT</span>)}
            </button>);
        })}
      </div>

      <div className="merchant-tabs" role="tablist" aria-label="Merchant sections">
        <Button variant="arcade" size="arcade" type="button" role="tab" aria-selected={tab === 'stock'} className={`btn btn-sm merchant-tab${tab === 'stock' ? ' is-on' : ''}`} onClick={() => { setTab('stock'); setLine(GREETING); }}>
          <PixelIcon name="gift" size={2}/>
          BUCKETS
        </Button>
        <Button variant="arcade" size="arcade" type="button" role="tab" aria-selected={tab === 'binder'} className={`btn btn-sm merchant-tab${tab === 'binder' ? ' is-on' : ''}`} onClick={() => setTab('binder')}>
          <PixelIcon name="book" size={2}/>
          RECIPE BOOK {owned.size}/{CARDS.length}
        </Button>
      </div>

      {note && (<p className="merchant-note" role="status">{note}</p>)}

      {tab === 'stock' && (<div className="stock-grid">
          {PACKS.map((pack) => {
            const isDeal = pack.id === deal.id;
            const price = isDeal ? dealPrice : pack.price;
            const can = save.coins >= price;
            return (<article className={`pack-card${isDeal ? ' is-deal' : ''}`} key={pack.id}>
                {isDeal && <span className="pack-deal-tag">TODAY’S SPECIAL · 25% OFF</span>}
                <div className="pack-art-wrap">
                  <span className="pack-foil" aria-hidden="true"/>
                  <PackArt pack={pack}/>
                </div>
                <div className="pack-body">
                  <h3>{pack.name}</h3>
                  <p>{pack.desc}</p>
                  <p className="pack-odds">{Object.entries(pack.odds).map(([rarity, chance]) => `${RARITY_LABEL[rarity]} ${chance}%`).join(' · ')}</p>
                </div>
                <Button variant="arcade" size="arcade" type="button" className="btn btn-sm btn-gold pack-buy" disabled={!can} onClick={() => buy(pack, price)}>
                  <PixelIcon name="coin" size={2}/>
                  {can ? fmt(price) : `${fmt(price - save.coins)} SHORT`}
                </Button>
              </article>);
        })}
          <p className="merchant-foot">
            Duplicates are weighed back as coins. Every piece lives in your recipe book for both modes.
          </p>
        </div>)}

      {tab === 'binder' && (<>
          <p className="merchant-foot">Click an owned piece to slide it into a pocket. Click an equipped piece to put it back.</p>
          <div className="binder-grid">
            {CARDS.map((card) => {
                const has = owned.has(card.id);
                const on = equipped.includes(card.id);
                return (<GameCard key={card.id} card={card} owned={has} equipped={on} locked={!has} onClick={has ? () => equip(card) : undefined}/>);
            })}
          </div>
        </>)}

      {equippedCards(save).length > 0 && (<p className="merchant-hint">
          <PixelIcon name="user" size={2}/>
          EQUIPPED: {equippedCards(save).map((card) => card.name).join(' + ')}
        </p>)}

      {reveal && (<PackOpening result={reveal} line="Go on. Rip the lid off." onDone={finishReveal}/>)}
    </section>);
}
