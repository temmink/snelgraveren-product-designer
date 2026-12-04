import React, { useEffect, useRef, useState } from 'react';
import { normalizeAngle } from './textRotation';

/**
 * Number field for an angle in degrees (0–359), used for text in the template
 * builder's layer panel and the customer designer's Edit tab.
 *
 * Commits on Enter or blur — never per keystroke: typing "270" passes through
 * 2 and 27, and each commit settles the element into its zone and records an
 * undo step, so committing those would move the text and litter the history.
 * Escape puts the current value back. While the field is not being edited it
 * follows `value`, so a drag with the rotate handle shows up here.
 *
 * Labels come from the caller (translated in each app's own text domain).
 */
export default function AngleField({ value, onCommit, label, id, className, inputClassName }) {
  const current = normalizeAngle(value);
  const [draft, setDraft] = useState(String(current));
  const editing = useRef(false);

  useEffect(() => {
    if (!editing.current) setDraft(String(current));
  }, [current]);

  const commit = () => {
    editing.current = false;
    const parsed = parseInt(draft, 10);
    if (!Number.isFinite(parsed)) { setDraft(String(current)); return; }
    const next = normalizeAngle(parsed);
    setDraft(String(next));
    if (next !== current) onCommit(next);
  };

  return (
    <label className={className} htmlFor={id}>
      {label}
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min="0"
        max="359"
        step="1"
        value={draft}
        className={inputClassName}
        onFocus={() => { editing.current = true; }}
        onChange={(e) => { editing.current = true; setDraft(e.target.value); }}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); }
          if (e.key === 'Escape') { editing.current = false; setDraft(String(current)); e.currentTarget.blur(); }
        }}
      />
    </label>
  );
}
