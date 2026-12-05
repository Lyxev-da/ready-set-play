import { useEffect, useRef, useState } from 'react';
import { useWeather } from '../game/weather';
import { WeatherFx } from '../game/weatherFx';
import { PixelIcon } from './PixelIcon';

/**
 * Living sky behind the arcade. Renders the pixel weather particles and a
 * colour grade that tints the stage without touching the play field. When
 * `announce` is set, a shift in the sky also flashes a small in-world notice.
 */
export function WeatherLayer({ announce = false, className = '' }) {
    const { weather, slot } = useWeather();
    const canvas = useRef(null);
    const fx = useRef(null);
    const first = useRef(true);
    const [shift, setShift] = useState(null);

    useEffect(() => {
        const el = canvas.current;
        if (!el)
            return;
        const layer = new WeatherFx(el);
        fx.current = layer;
        layer.setWeather(weather.kind, weather);
        const host = el.parentElement ?? el;
        const measure = () => {
            const r = host.getBoundingClientRect();
            layer.resize(r.width, r.height, r.width < 640 ? 3 : 4);
        };
        let ro = null;
        if (typeof ResizeObserver !== 'undefined') {
            ro = new ResizeObserver(measure);
            ro.observe(host);
        }
        else {
            window.addEventListener('resize', measure);
        }
        measure();
        layer.start();
        return () => {
            ro?.disconnect();
            window.removeEventListener('resize', measure);
            layer.stop();
            fx.current = null;
        };
        // The layer lives for the whole screen; weather changes are handled below.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        fx.current?.setWeather(weather.kind, weather);
    }, [weather.kind, weather]);

    useEffect(() => {
        if (!announce)
            return;
        if (first.current) {
            first.current = false;
            return;
        }
        setShift(weather);
        const id = window.setTimeout(() => setShift(null), 3800);
        return () => window.clearTimeout(id);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [announce, slot, weather.id]);

    return (<>
      <canvas ref={canvas} className={`weather-canvas${className ? ` ${className}` : ''}`} aria-hidden="true"/>
      <div className={`weather-grade wx-${weather.kind}`} data-weather={weather.kind} aria-hidden="true"/>
      {announce && shift && (<p key={slot} className={`weather-shift wx-${shift.kind}`} role="status">
          <PixelIcon name={shift.icon} size={2}/>
          <span>THE SKY SHIFTS</span>
          <b>{shift.name}</b>
        </p>)}
    </>);
}
