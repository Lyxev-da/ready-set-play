import { RARITY_LABEL } from '../game/cards';
import { CardArt, CardBack } from './CardArt';

/** Presentational card front: art window, nameplate, rules and flavour. */
export function CardFace({ card, equipped = false, locked = false, state = '' }) {
    return (<span className={`game-card rar-${card.rarity}${equipped ? ' is-equipped' : ''}${locked ? ' is-locked' : ''}`}>
      <span className="game-card-frame">
        <span className="game-card-top">
          <span className="game-card-type">{card.type}</span>
          <span className="game-card-rarity">{RARITY_LABEL[card.rarity]}</span>
        </span>
        <span className="game-card-art">
          <CardArt id={card.id}/>
        </span>
        <span className="game-card-name">{card.name}</span>
        <span className="game-card-ability">{card.desc}</span>
        <span className="game-card-flavor">{card.flavor}</span>
        {equipped && <span className="game-card-ribbon">EQUIPPED</span>}
        {locked && <span className="game-card-ribbon is-locked">LOCKED</span>}
        {state && <span className="game-card-ribbon">{state}</span>}
      </span>
    </span>);
}

/** Clickable card used in the binder. */
export function GameCard({ card, equipped, locked, onClick }) {
    return (<button type="button" className="game-card-button" onClick={onClick} disabled={!onClick} aria-label={`${card.name}. ${card.type}. ${card.desc}${equipped ? ' Equipped.' : ''}${locked ? ' Locked.' : ''}`}>
      <CardFace card={card} equipped={equipped} locked={locked}/>
    </button>);
}

/** Face-down card that flips to reveal its front when clicked. */
export function FlipCard({ card, flipped, onFlip }) {
    return (<button type="button" className={`flip-card rar-${card.rarity}${flipped ? ' is-flipped' : ''}`} onClick={flipped ? undefined : onFlip} disabled={flipped} aria-label={flipped ? `${card.name}. ${card.desc}` : 'Face-down card. Reveal it.'}>
      <span className="flip-inner">
        <span className="flip-face flip-back">
          <span className="flip-back-art"><CardBack/></span>
        </span>
        <span className="flip-face flip-front">
          <CardFace card={card} state={card.duplicate ? 'DUPLICATE' : ''}/>
        </span>
      </span>
    </button>);
}
