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
    <div
      className="absolute bottom-[5em] right-[calc(25%+1.2em)] z-[5] flex w-[24em] max-w-[calc(100%-2.4em)] animate-[x26-tin_0.4s_ease_0.8s_both] gap-[0.7em] rounded-[4px] border border-solid border-[#333] bg-[#202020] px-[1em] py-[0.8em] font-[system-ui] text-[0.88em] text-[#ccc] shadow-[0_6px_20px_#000a] mobile:hidden [&_b]:text-white"
      role="status"
    >
      <span className="text-[#3794ff]">ⓘ</span>
      <div>
        <b>Tip</b> — click a <span className="text-[#e5a46a]">pet file</span> in Explorer to preview it,
        <br />
        or switch tabs to look around.
      </div>
      <button
        type="button"
        className="ml-auto cursor-pointer self-start text-[#888]"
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
