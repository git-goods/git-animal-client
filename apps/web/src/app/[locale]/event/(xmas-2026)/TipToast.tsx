'use client';

import { useEffect, useState } from 'react';

const KEY = 'xmas2026-tip-dismissed';

export function TipToast() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(localStorage.getItem(KEY) !== '1');
  }, []);
  if (!open) return null;
  return (
    <div className="x26-toast" role="status">
      <span style={{ color: '#3794ff' }}>ⓘ</span>
      <div>
        <b>Tip</b> — click a <span style={{ color: '#e5a46a' }}>pet file</span> in Explorer to preview it,
        <br />
        or switch tabs to look around.
      </div>
      <button
        type="button"
        aria-label="close tip"
        onClick={() => {
          localStorage.setItem(KEY, '1');
          setOpen(false);
        }}
      >
        ✕
      </button>
    </div>
  );
}
