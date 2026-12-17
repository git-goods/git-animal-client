'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button, TextField } from '@gitanimals/ui-tailwind';
import { toast } from 'sonner';

import { GitanimalsLine } from '@/components/Gitanimals';

import { LINE_SIZE } from './lineParams';

interface PreviewProps {
  petId: string | null;
  width: number;
  height: number;
}

// 렌더 서버의 1 Type 이미지는 줄이면 잘리므로 늘 실제 크기로 그리고, 칸보다 크면 칸 안에서 민다
export function LinePreview({ petId, width, height }: PreviewProps) {
  return (
    <div className="overflow-auto max-h-[316px] rounded-[16px] bg-white mobile:max-h-[180px] mobile:rounded-[12px]">
      <div className="grid place-items-center min-w-fit p-[24px] mobile:p-[12px]" style={{ height: height + 48 }}>
        <div className="outline-dashed outline-2 outline-offset-4 outline-black-alpha-25 rounded-[4px]">
          <GitanimalsLine petId={petId} sizes={[width, height]} />
        </div>
      </div>
    </div>
  );
}

interface SizeInputProps {
  width: number;
  height: number;
  onChange: (width: number, height: number) => void;
}

const APPLY_DELAY_MS = 300;

export function LineSizeInput({ width, height, onChange }: SizeInputProps) {
  const t = useTranslations('Mypage');
  const [draft, setDraft] = useState({ width: String(width), height: String(height) });

  const sentRef = useRef({ width, height });

  // 기본값 버튼이나 뒤로 가기로 바깥 값이 바뀌면 입력칸도 따라간다.
  // 내가 보낸 값이 늦게 돌아온 것이면 그사이 친 글자를 덮지 않는다
  useEffect(() => {
    if (width === sentRef.current.width && height === sentRef.current.height) return;
    sentRef.current = { width, height };
    setDraft({ width: String(width), height: String(height) });
  }, [width, height]);

  const pendingRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const w = Number(draft.width);
    const h = Number(draft.height);
    if (w === width && h === height) return;
    if (w > LINE_SIZE.max || h > LINE_SIZE.max) {
      toast.error(t('line-set-error'), { id: 'line-size-max' });
      return;
    }
    if (!isValidSize(w) || !isValidSize(h)) return;
    const apply = () => {
      pendingRef.current = null;
      sentRef.current = { width: w, height: h };
      onChange(w, h);
    };
    pendingRef.current = apply;
    const timer = setTimeout(apply, APPLY_DELAY_MS);
    return () => {
      clearTimeout(timer);
      pendingRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  // 칸을 떠날 때: 기다리던 값은 바로 반영하고(탭을 바로 누르면 늦게 반영돼 이동과 겹친다),
  // 받아들일 수 없는 값(빈칸·0·1000 초과·소수)은 실제로 쓰이는 크기로 되돌린다
  const onBlur = () => {
    if (pendingRef.current) return pendingRef.current();
    if (!isValidSize(Number(draft.width)) || !isValidSize(Number(draft.height))) {
      setDraft({ width: String(width), height: String(height) });
    }
  };

  return (
    <section onBlur={onBlur}>
      <h2 className="glyph15-bold text-white mb-[10px]">{t('image-size')}</h2>
      <div className="flex items-end gap-[10px]">
        <SizeField label={t('width')} value={draft.width} onChange={(v) => setDraft((d) => ({ ...d, width: v }))} />
        <span className="pb-[10px] text-white-alpha-75">×</span>
        <SizeField label={t('height')} value={draft.height} onChange={(v) => setDraft((d) => ({ ...d, height: v }))} />
        <Button
          variant="secondary"
          size="m"
          className="px-[16px]"
          onClick={() => {
            const { width: w, height: h } = LINE_SIZE.default;
            sentRef.current = { width: w, height: h };
            setDraft({ width: String(w), height: String(h) });
            onChange(w, h);
          }}
        >
          {t('reset-size')}
        </Button>
      </div>
      <p className="mt-[8px] glyph12-regular text-white-alpha-50">{t('size-hint')}</p>
    </section>
  );
}

function isValidSize(value: number) {
  return Number.isInteger(value) && value >= LINE_SIZE.min && value <= LINE_SIZE.max;
}

function SizeField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="flex flex-col gap-[4px] glyph12-regular text-white-alpha-75">
      {label}
      <TextField
        type="number"
        inputMode="numeric"
        min={LINE_SIZE.min}
        max={LINE_SIZE.max}
        step={1}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-[110px] mobile:w-[96px]"
      />
    </label>
  );
}
