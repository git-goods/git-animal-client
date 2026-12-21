'use client';

import { useEffect, useRef } from 'react';
import { cn } from '@gitanimals/ui-tailwind';

import { createTreeEngine } from '../../landing/(christmas-ascii)/tree-engine';

import { PetImg } from './PetImg';
import { FLASH } from './styles';

const GIFTS = ['GINGERBREAD', 'GINGERBREAD_SMILE', 'POLAR_BEAR', 'GINGERBREAD_DOT', 'GINGERBREAD_ICING'];

// 홈 트리 엔진을 옆모습(cam 1)으로만 그린다. 배경은 엔진 배경색(#0D0D0F)과 같게 둔다.
export function TreeView({ flash }: { flash: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = createTreeEngine();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t0 = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = Math.round(w * dpr);
      const H = Math.round(h * dpr);
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      engine.draw(ctx, w, h, 'https://www.gitanimals.org', 'classic', {
        cam: 1,
        reveal: 0,
        grow: 1,
        drop: 1,
        treeMix: 1,
        time: reduceMotion ? 0 : (now - t0) / 1000,
        dpr,
        fs: 8,
        bloomScale: 0.7,
        fill: 0.86,
        treeDrop: 0,
        centerX: w / 2,
        fall: !reduceMotion,
        baubles: true,
      });
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[#0d0d0f]">
      <canvas
        ref={canvasRef}
        className={cn('block min-h-0 w-full flex-1', flash && FLASH)}
        aria-label="ascii christmas tree"
      />
      <div className="flex flex-none items-end justify-center gap-[1em] pb-[0.6em] pt-[0.2em]">
        {GIFTS.map((type) => (
          <PetImg key={type} type={type} size={56} className="h-auto w-[4.6em]" />
        ))}
      </div>
    </div>
  );
}
