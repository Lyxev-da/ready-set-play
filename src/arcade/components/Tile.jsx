import { Button } from '@/components/ui/button';
import { useEffect, useMemo, useRef } from 'react';
import { GLYPHS } from '../game/glyphs';
import { mountTileFx } from '../game/mutationFx';
import { analyze, finalMats, toDigits } from '../game/patterns';
/**
 * One digit block: a procedural 16×20 pixel texture with a 5×7 bitmap digit
 * on top. Size comes from the --px custom property (one texel). Mutated rolls
 * add a tiny canvas behind the glyph, drawn at native tile resolution.
 */
export function Tile({ ch, mat, animKey = 0, anim = '', live = false, nudge = false, onNudge, flipping = false, label, mutation = null, seed = 0, }) {
    const d = GLYPHS[ch] ?? GLYPHS['?'];
    const cls = [
        'tile',
        `mat-${mat < 0 ? 'blank' : mat}`,
        anim,
        live ? 'is-live' : '',
        flipping ? 'is-flipping' : '',
        onNudge ? 'is-nudgeable' : '',
        mat >= 3 ? 'shiny' : '',
    ]
        .filter(Boolean)
        .join(' ');
    const face = (<>
      <i className="tile-face"/>
      {mutation ? <TileFx mutation={mutation} seed={seed}/> : null}
      <svg className={`tile-glyph${nudge ? ' nudge' : ''}`} viewBox="0 0 5.5 7.5" shapeRendering="crispEdges" aria-hidden="true">
        <path className="g-sh" d={d} transform="translate(0.5 0.5)"/>
        <path className="g-ink" d={d}/>
      </svg>
    </>);
    return (<div className="tile-slot">
      {onNudge ? (<Button variant="arcade" size="arcade" key={animKey} type="button" className={cls} onClick={onNudge} aria-label={label ?? 'Nudge this digit'} disabled={flipping}>
          {face}
        </Button>) : (<div key={animKey} className={cls}>
          {face}
        </div>)}
    </div>);
}
/** Low-resolution pixel effect drawn beneath the digit glyph. */
function TileFx({ mutation, seed }) {
    const ref = useRef(null);
    useEffect(() => {
        if (!mutation)
            return;
        return mountTileFx(ref.current, mutation, seed);
    }, [mutation, seed]);
    return <canvas ref={ref} className="tile-fx" width={16} height={20} aria-hidden="true"/>;
}
/** A whole number as small tiles, for lists. Materials are derived from its patterns unless given. */
export function MiniNumber({ digits, mats, dim = false }) {
    const m = useMemo(() => mats ?? finalMats(analyze(toDigits(digits))), [digits, mats]);
    return (<span className={`mini${dim ? ' is-dim' : ''}`} role="img" aria-label={digits.split('').join(' ')}>
      {digits.split('').map((c, i) => (<Tile key={i} ch={c} mat={m[i] ?? 0}/>))}
    </span>);
}
