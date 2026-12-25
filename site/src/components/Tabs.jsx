import { useRef } from 'react';

const STEP = { ArrowRight: 1, ArrowLeft: -1 };

/** `tabs` is [{ id, label, panel }]. Hidden panels stay in the page so search engines can read them. */
export function Tabs({ label, tabs, selected, onSelect }) {
  const buttons = useRef({});
  const onKeyDown = (e) => {
    const at = tabs.findIndex((t) => t.id === selected);
    const to = { Home: 0, End: tabs.length - 1 }[e.key] ?? (STEP[e.key] && (at + STEP[e.key] + tabs.length) % tabs.length);
    if (to === undefined) return;
    e.preventDefault();
    onSelect(tabs[to].id);
    buttons.current[tabs[to].id].focus();
  };
  return (
    <>
      <div className="tabs" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {tabs.map((t) => (
          <button
            key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-controls={`panel-${t.id}`}
            aria-selected={t.id === selected} tabIndex={t.id === selected ? 0 : -1}
            ref={(el) => { buttons.current[t.id] = el; }} onClick={() => onSelect(t.id)}
          >{t.label}</button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.id} role="tabpanel" id={`panel-${t.id}`} aria-labelledby={`tab-${t.id}`} hidden={t.id !== selected}>{t.panel}</div>
      ))}
    </>
  );
}
