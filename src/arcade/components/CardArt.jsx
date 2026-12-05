import { useEffect, useRef } from 'react';
import { paintCardArt, paintCardBack } from '../game/cardArt';

/** Pixel illustration for one merchant card. */
export function CardArt({ id }) {
    const ref = useRef(null);
    useEffect(() => {
        const canvas = ref.current;
        if (!canvas)
            return;
        const ctx = canvas.getContext('2d');
        if (!ctx)
            return;
        ctx.imageSmoothingEnabled = false;
        paintCardArt(ctx, canvas.width, canvas.height, id);
    }, [id]);
    return <canvas ref={ref} width={28} height={36} className="card-art-canvas" aria-hidden="true"/>;
}

/** Ornate pixel back used while a pack card is still face down. */
export function CardBack() {
    const ref = useRef(null);
    useEffect(() => {
        const canvas = ref.current;
        if (!canvas)
            return;
        const ctx = canvas.getContext('2d');
        if (!ctx)
            return;
        ctx.imageSmoothingEnabled = false;
        paintCardBack(ctx, canvas.width, canvas.height);
    }, []);
    return <canvas ref={ref} width={28} height={36} className="card-art-canvas" aria-hidden="true"/>;
}
