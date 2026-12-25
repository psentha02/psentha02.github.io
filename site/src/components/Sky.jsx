// Fixed positions, so the prerendered page and the browser draw the same sky.
const noise = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

const STARS = Array.from({ length: 110 }, (_, i) => ({
  x: Math.round(noise(i + 1) * 1000) / 10,
  y: Math.round(noise(i + 200) * 1000) / 10,
  r: 1 + Math.round(noise(i + 400) * 10) / 10,
  bright: noise(i + 600) > 0.9,
}));

export const Sky = () => (
  <div className="sky" aria-hidden="true">
    {STARS.map((s, i) => <i key={i} className={s.bright ? 'bright' : undefined} style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.r, height: s.r }} />)}
  </div>
);
