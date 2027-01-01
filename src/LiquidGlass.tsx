import { useEffect, useId, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { displacementMap } from './displacement';
import { resolveMaterial, type GlassMaterial, type GlassPreset } from './presets';

export interface LiquidGlassProps extends HTMLAttributes<HTMLDivElement>, Partial<GlassMaterial> {
  children: ReactNode;
  preset?: GlassPreset;
  shadow?: boolean;
  /** 'off' uses only frost, tint and highlights. */
  refraction?: 'auto' | 'off';
}
const clamp = (n: number, min: number, max: number) => Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;

export function LiquidGlass({
  children, preset, blur, distortion, edge, opacity, saturation, radius, tint,
  highlight, lightAngle, shadow = true, refraction = 'auto', style, ...rest
}: LiquidGlassProps) {
  const material = resolveMaterial(preset, {blur, distortion, edge, opacity, saturation, radius, tint, highlight, lightAngle});
  const id = 'glass-' + useId().replace(/[^a-zA-Z0-9_-]/g, '_');
  const root = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<{url: string; w: number; h: number} | null>(null);
  const r = clamp(material.radius, 0, 300), e = clamp(material.edge, 1, 100);
  const amount = clamp(material.distortion, 0, 100), b = clamp(material.blur, 0, 60);
  const s = clamp(material.saturation, 0, 3), a = clamp(material.opacity, 0, 1);
  const hi = clamp(material.highlight, 0, 1), angle = clamp(material.lightAngle, 0, 360);
  const enabled = refraction !== 'off' && amount > 0;
  useEffect(() => {
    const element = root.current;
    if (!element || !enabled || !('ResizeObserver' in window) ||
        !window.CSS?.supports('backdrop-filter', 'url(#glass-probe)')) {
      setMap(null);
      return;
    }
    let frame = 0;
    let lastSize = '';
    function update() {
      const w = element!.offsetWidth, h = element!.offsetHeight;
      if (w < 2 || h < 2) { lastSize = ''; setMap(null); return; }
      const key = w + 'x' + h;
      if (lastSize === key) return;
      try {
        const pixels = displacementMap(w, h, r, e);
        const canvas = document.createElement('canvas');
        canvas.width = pixels.width; canvas.height = pixels.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) { setMap(null); return; }
        const image = ctx.createImageData(pixels.width, pixels.height);
        image.data.set(pixels.data);
        ctx.putImageData(image, 0, 0);
        setMap({url: canvas.toDataURL(), w, h});
        lastSize = key;
      } catch {
        // A blocked data URL, unavailable canvas or similar browser limitation
        // must not prevent the underlying glass surface or children rendering.
        setMap(null);
      }
    }
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    });
    observer.observe(element);
    update();
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [r, e, enabled]);

  const basic = 'blur(' + b + 'px) saturate(' + s + ')';
  const refractive = 'url(#' + id + ')';
  const layer: CSSProperties = {position:'absolute', inset:0, borderRadius:'inherit', pointerEvents:'none'};
  // CSS gradient 135° points from the upper-left toward the lower-right.
  const rad = angle * Math.PI / 180;
  const dx = -Math.sin(rad) * 1.6;
  const dy = Math.cos(rad) * 1.6;
  const rim = 'inset ' + (-dx).toFixed(2) + 'px ' + (-dy).toFixed(2) + 'px 2px rgba(255,255,255,' + hi*.9 + '), inset ' + dx.toFixed(2) + 'px ' + dy.toFixed(2) + 'px 2px rgba(255,255,255,' + hi*.3 + '), inset 0 0 9px rgba(255,255,255,' + hi*.12 + ')';
  // Very strong displacement on narrow pills creates foldovers. Limit to the
  // smaller dimension; the slider remains in CSS pixels for larger surfaces.
  const scale = map ? Math.min(amount, Math.min(map.w, map.h) * .9) : amount;
  return <div {...rest} ref={root} style={{
    position:'relative', display:'inline-flex', verticalAlign:'middle',
    borderRadius:r, ...style,
  }}>
    {map && enabled && <svg aria-hidden="true" width="0" height="0" style={{position:'absolute',pointerEvents:'none'}}>
      <defs><filter id={id} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feImage href={map.url} x={0} y={0} width={map.w} height={map.h} preserveAspectRatio="none" result="map"/>
        <feDisplacementMap in="SourceGraphic" in2="map" scale={scale} xChannelSelector="R" yChannelSelector="G"/>
      </filter></defs>
    </svg>}
    <div aria-hidden="true" style={{...layer, overflow:'hidden', boxShadow:shadow ? '0 12px 35px -15px #0009' : undefined}}>
      {/* Keep the frost on a separate layer, so a rejected SVG backdrop filter
          does not erase the basic glass effect. */}
      <div style={{...layer, WebkitBackdropFilter:basic, backdropFilter:basic}}/>
      {map && enabled && <div style={{...layer, backdropFilter:refractive}}/>}
      <div style={{...layer, background:material.tint, opacity:a}}/>
      <div style={{...layer, background:'linear-gradient('+angle+'deg, rgba(255,255,255,'+hi*.12+'), transparent 38%, transparent 72%, rgba(255,255,255,'+hi*.035+'))'}}/>
      <div style={{...layer, boxShadow:rim, border:'1px solid rgba(255,255,255,'+hi*.22+')'}}/>
    </div>
    <div style={{position:'relative', display:'flex', flex:'1 1 auto', minWidth:0}}>{children}</div>
  </div>;
}
