import { useEffect, useRef, useState } from 'react';

const STIFFNESS = 0.06;
const DAMPING = 0.9;
const REACH = 260;
const MAX_ANGLE = 28;

const currentTheme = () => document.documentElement.dataset.theme || 'dark';

/** The hanging bulb. It leans toward the pointer and switches the theme when clicked. */
export function Pendant() {
  const ref = useRef(null);
  const [theme, setTheme] = useState('dark');

  useEffect(() => { setTheme(currentTheme()); }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const state = { angle: 0, velocity: 0, target: 0, frame: 0 };
    const tick = () => {
      state.velocity = (state.velocity + (state.target - state.angle) * STIFFNESS) * DAMPING;
      state.angle += state.velocity;
      ref.current.style.transform = `rotate(${state.angle.toFixed(2)}deg)`;
      const moving = Math.abs(state.velocity) > 0.01 || Math.abs(state.target - state.angle) > 0.05;
      state.frame = moving ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e) => {
      const dx = e.clientX - (window.innerWidth - 60);
      const near = Math.max(0, 1 - Math.hypot(dx, e.clientY + window.scrollY - 100) / REACH);
      state.target = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, -dx * 0.35 * near));
      if (!state.frame) state.frame = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', onMove);
    return () => { window.removeEventListener('pointermove', onMove); cancelAnimationFrame(state.frame); };
  }, []);

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try { localStorage.setItem('theme', next); } catch { /* storage blocked: lasts for this visit */ }
  };
  const label = `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`;

  return (
    <div className="pendant" ref={ref}>
      <span className="cord" />
      <button type="button" onClick={toggle} aria-label={label} title={label}>
        <svg viewBox="0 0 40 60" width="40" height="60" aria-hidden="true">
          <path className="cap" d="M14 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v12H14z" />
          <path className="thread" d="M14 7.5h12M14 11.5h12" />
          <path className="glass" d="M14 16c0 6-9 9-9 21a15 15 0 0 0 30 0c0-12-9-15-9-21z" />
          <path className="filament" d="M17 17v13l3 5 3-5V17" />
        </svg>
      </button>
    </div>
  );
}
