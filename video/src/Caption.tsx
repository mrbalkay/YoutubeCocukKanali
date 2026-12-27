import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/baloo-2/latin-ext-800.css';
import {pop} from './lib';
type Line = {start: number; end: number; text: string};
/** Sentence-by-sentence captions with the spoken word highlighted */
export const Captions: React.FC<{lines: Line[]; t: number; hi: string; ink: string; wide?: boolean}> = ({lines, t, hi, ink, wide}) => {
  const chunks = lines.flatMap((l) => {
    const parts = l.text.match(/[^.!?]+[.!?]+/g)!.map((s) => s.trim());
    const n = parts.reduce((a, p) => a + p.length, 0); let at = l.start;
    return parts.map((p) => { const d = ((l.end - l.start) * p.length) / n; const c = {text: p, start: at, end: at + d}; at += d; return c; });
  });
  let i = -1; chunks.forEach((c, k) => { if (t >= c.start - 0.03) i = k; });
  if (i < 0 || t > chunks[i].end + 0.35) return null;
  const c = chunks[i]; const words = c.text.split(' '); const n = c.text.length; let at = c.start;
  return (
    <div style={{position: 'absolute', ...(wide ? {bottom: 34} : {top: 215}), left: 70, right: 70, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 26px', fontFamily: '"Baloo 2"', fontWeight: 800, fontSize: wide ? 92 : n <= 20 ? Math.min(122, 1900 / n) : 106, lineHeight: 1.08, textTransform: 'none', scale: String(0.75 + 0.25 * pop(t, c.start - 0.03, 0.35))}}>
      {words.map((w, k) => { const s = at; at += ((c.end - c.start) * (w.length + 1)) / n; const on = t >= s && t < at;
        return <span key={k} style={{color: on ? hi : '#fff', WebkitTextStroke: `22px ${ink}`, paintOrder: 'stroke fill', strokeLinejoin: 'round', translate: on ? '0 -8px' : '0 0', filter: 'drop-shadow(0 8px 0 rgba(0,0,0,.25))'} as React.CSSProperties}>{w}</span>; })}
    </div>
  );
};
