import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { CARDS, CARD_SLOTS, PACKS, RARITY_LABEL, equippedCards } from '../game/cards';
import { fmt } from '../game/format';
import { PixelIcon } from './PixelIcon';

/**
 * The merchant takes over the stage area. Buying a pack opens immediately and
 * shows a reveal; the CARDS tab is the two-slot loadout screen.
 */
export function Merchant({ save, onClose, onBuyPack, onEquipCard }) {
    const [tab, setTab] = useState('packs');
    const [reveal, setReveal] = useState(null);
    const [note, setNote] = useState('');
    const owned = new Set(save.cards?.owned ?? []);
    const equipped = save.cards?.equipped ?? [];

    const buy = (pack) => {
        const result = onBuyPack(pack.id);
        if (result.error) {
            setNote(result.error);
            return;
        }
        setNote('');
        setReveal(result);
    };
    const equip = (card) => {
        if (!owned.has(card.id))
            return;
        if (equipped.length >= CARD_SLOTS && !equipped.includes(card.id)) {
            setNote('TWO SLOTS FULL. UNEQUIP A CARD FIRST.');
            return;
        }
        setNote('');
        onEquipCard(card.id);
    };

    return (<section className="merchant" aria-label="The merchant">
      <header className="merchant-head">
        <div className="merchant-portrait">
          <PixelIcon name="user" size={5}/>
        </div>
        <div className="merchant-title">
          <p className="merchant-eyebrow">THE BACK-ALLEY MERCHANT</p>
          <h2>CARDS &amp; PACKS</h2>
          <p>Two slots. Coins only. No refunds.</p>
        </div>
        <div className="merchant-wallet" aria-label={`${fmt(save.coins)} coins`}>
          <PixelIcon name="coin" size={2}/>
          <b>{fmt(save.coins)}</b>
        </div>
        <Button variant="arcade" size="arcade" type="button" className="btn btn-sm merchant-close" onClick={onClose} aria-label="Leave the merchant">
          <PixelIcon name="close" size={2}/>
        </Button>
      </header>

      <div className="merchant-slots" aria-label="Equipped cards">
        {Array.from({ length: CARD_SLOTS }, (_, i) => {
            const card = CARDS.find((c) => c.id === equipped[i]);
            return (<div key={i} className={`equip-slot${card ? ` rar-${card.rarity}` : ''}`}>
              <span>SLOT {i + 1}</span>
              {card ? (<>
                  <PixelIcon name={card.icon} size={2}/>
                  <b>{card.name}</b>
                </>) : (<i>EMPTY</i>)}
            </div>);
        })}
      </div>

      <div className="merchant-tabs" role="tablist" aria-label="Merchant sections">
        <Button variant="arcade" size="arcade" type="button" role="tab" aria-selected={tab === 'packs'} className={`btn btn-sm merchant-tab${tab === 'packs' ? ' is-on' : ''}`} onClick={() => setTab('packs')}>
          <PixelIcon name="gift" size={2}/>
          PACKS
        </Button>
        <Button variant="arcade" size="arcade" type="button" role="tab" aria-selected={tab === 'cards'} className={`btn btn-sm merchant-tab${tab === 'cards' ? ' is-on' : ''}`} onClick={() => setTab('cards')}>
          <PixelIcon name="book" size={2}/>
          CARDS {owned.size}/{CARDS.length}
        </Button>
      </div>

      {note && (<p className="merchant-note" role="status">{note}</p>)}

      {tab === 'packs' && (<div className="pack-grid">
          {PACKS.map((pack) => {
            const can = save.coins >= pack.price;
            return (<article className="pack-card" key={pack.id}>
                <div className="pack-art" aria-hidden="true">
                  <PixelIcon name="gift" size={5}/>
                  <i>{pack.size} CARDS</i>
                </div>
                <div className="pack-body">
                  <h3>{pack.name}</h3>
                  <p>{pack.desc}</p>
                  <p className="pack-odds">{Object.entries(pack.odds).map(([rarity, chance]) => `${RARITY_LABEL[rarity]} ${chance}%`).join(' · ')}</p>
                </div>
                <Button variant="arcade" size="arcade" type="button" className="btn btn-sm btn-gold pack-buy" disabled={!can} onClick={() => buy(pack)}>
                  <PixelIcon name="coin" size={2}/>
                  {can ? fmt(pack.price) : `${fmt(pack.price - save.coins)} SHORT`}
                </Button>
              </article>);
        })}
          <p className="merchant-foot">Duplicates are refunded in coins. Every pack card stays in your collection for both modes.</p>
        </div>)}

      {tab === 'cards' && (<>
          <p className="merchant-foot">Equip two cards. Click an owned card to slot it; click an equipped card to take it out.</p>
          <div className="card-grid">
            {CARDS.map((card) => {
                const has = owned.has(card.id);
                const on = equipped.includes(card.id);
                return (<CardFace key={card.id} card={card} owned={has} equipped={on} onClick={has ? () => equip(card) : undefined}/>);
            })}
          </div>
        </>)}

      {reveal && (<div className="pack-reveal" role="dialog" aria-modal="true" aria-label="Pack opened">
          <div className="reveal-panel">
            <p className="merchant-eyebrow">THE MERCHANT SLIDES THREE CARDS ACROSS</p>
            <h3>{reveal.pack.name} OPENED</h3>
            <div className="reveal-grid">
              {reveal.revealed.map((card, i) => (<CardFace key={`${card.id}-${i}`} card={card} duplicate={card.duplicate}/>))}
            </div>
            {reveal.refund > 0 && (<p className="reveal-refund">
                <PixelIcon name="coin" size={2}/>
                DUPLICATES REFUNDED +{fmt(reveal.refund)}
              </p>)}
            <Button variant="arcade" size="arcade" type="button" className="btn btn-sm btn-gold" onClick={() => setReveal(null)}>
              BACK TO THE STALL
            </Button>
          </div>
        </div>)}

      <p className="merchant-hint">
        <PixelIcon name="user" size={2}/>
        {equippedCards(save).length ? `EQUIPPED: ${equippedCards(save).map((card) => card.name).join(' + ')}` : 'NOTHING EQUIPPED. THE CARDS DO NOTHING WHILE THEY SIT IN THE BINDER.'}
      </p>
    </section>);
}

function CardFace({ card, owned = true, equipped = false, duplicate = false, onClick }) {
    const locked = !owned && !duplicate;
    return (<button type="button" className={`card-face rar-${card.rarity}${equipped ? ' is-equipped' : ''}${locked ? ' is-locked' : ''}${duplicate ? ' is-duplicate' : ''}`} onClick={onClick} disabled={!onClick} aria-label={`${card.name}. ${card.desc}${equipped ? ' Equipped.' : ''}`}>
      <span className="card-rar">{RARITY_LABEL[card.rarity]}</span>
      <span className="card-icon" aria-hidden="true">
        <PixelIcon name={card.icon} size={3}/>
      </span>
      <b className="card-name">{card.name}</b>
      <span className="card-desc">{card.desc}</span>
      {equipped && <i className="card-state">EQUIPPED</i>}
      {duplicate && <i className="card-state is-dupe">DUPLICATE</i>}
      {locked && <i className="card-state">LOCKED</i>}
    </button>);
}
