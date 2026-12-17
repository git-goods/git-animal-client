/* eslint-disable @next/next/no-img-element */
'use client';

import { type ReactNode, useState } from 'react';
import { useTranslations } from 'next-intl';
import { mergePersonas, type Persona } from '@gitanimals/api';
import { userQueries } from '@gitanimals/react-query';
import { Button, cn, Dialog } from '@gitanimals/ui-tailwind';
import { useQueryClient } from '@tanstack/react-query';
import { overlay } from 'overlay-kit';
import { toast } from 'sonner';

import { trackEvent } from '@/lib/analytics';
import { getPersonaImage } from '@/utils/image';

import { SpinningLoader } from './_components/SpinningLoader';
import { MergePreview } from './(merge)/MergePreview';
import { MergeResultModal } from './(merge)/MergeResult';
import { isBulkSellable, isRare } from './BulkSellPanel';
import { getMergeGain } from './mergeGain';

interface MultiMergePanelProps {
  selected: Map<string, Persona>;
  onChange: (next: Map<string, Persona>) => void;
}

export function MultiMergePanel({ selected, onChange }: MultiMergePanelProps) {
  const t = useTranslations('Mypage.Cleanup');
  const queryClient = useQueryClient();

  // 레벨 높은 순. 맨 앞이 기본으로 남길 펫이고, 남길 펫을 바꿔도 순서는 그대로다.
  const pets = [...selected.values()].sort((a, b) => Number(b.level) - Number(a.level));
  const [targetId, setTargetId] = useState<string>();
  const target = (targetId && selected.get(targetId)) || pets[0];
  // 재료 보호는 여러 마리 팔기와 같다. 남길 펫은 제한이 없다.
  const materials = pets.filter((p) => p.id !== target.id && isBulkSellable(p));
  const excluded = pets.length - 1 - materials.length;
  const from = Number(target.level);
  const to = from + getMergeGain(materials);

  const merge = async () => {
    try {
      const result = await mergePersonas({
        increasePersonaId: target.id,
        deletePersonaId: materials.map((p) => p.id),
      });
      trackEvent('click_pet_bulk_merge', { count: materials.length, page_name: 'mypage', location: 'my_pet' });
      onChange(new Map());
      overlay.open(({ isOpen, close }) => <MergeResultModal isOpen={isOpen} onClose={close} result={result} />);
    } catch {
      toast.error(t('merge-fail'));
    } finally {
      queryClient.invalidateQueries({ queryKey: userQueries.allKey() });
    }
  };

  const onMergeClick = () => {
    const rareCount = materials.filter(isRare).length;

    overlay.open(({ isOpen, close }) => (
      <MergeConfirm
        isOpen={isOpen}
        onClose={close}
        onConfirm={async () => {
          await merge();
          close();
        }}
        title={t('merge-confirm-title', { count: materials.length })}
        target={target}
        materials={materials}
        resultLevel={to}
      >
        <span className="block">{t('merge-confirm-desc', { from, to })}</span>
        {rareCount > 0 && <span className="block text-brand-canary">{t('rare-warning', { count: rareCount })}</span>}
      </MergeConfirm>
    ));
  };

  return (
    <div className="flex flex-col gap-[12px] text-white min-h-0">
      <span className="glyph12-regular text-white-alpha-75">{t('merge-target-hint')}</span>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] gap-[4px] overflow-y-auto min-h-0 max-h-[240px] mobile:hidden">
        {pets.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setTargetId(p.id)}
            aria-pressed={p.id === target.id}
            className={cn(
              'flex flex-col items-center p-0 pb-[2px] bg-transparent rounded-[6px] border-2 border-solid border-transparent cursor-pointer',
              p.id === target.id && 'border-brand-canary',
              p.id !== target.id && !isBulkSellable(p) && 'opacity-30',
            )}
          >
            <img
              src={getPersonaImage(p.type)}
              alt=""
              width={40}
              height={40}
              className="size-[40px] object-contain [image-rendering:pixelated]"
            />
            <span className="glyph12-regular text-white-alpha-75">Lv.{p.level}</span>
          </button>
        ))}
      </div>
      <b className="glyph16-bold">{t('merge-preview', { count: materials.length, from, to })}</b>
      {excluded > 0 && (
        <span className="glyph12-regular text-white-alpha-50">{t('merge-excluded', { count: excluded })}</span>
      )}
      <Button size="s" onClick={onMergeClick} disabled={materials.length === 0}>
        {t('merge')}
      </Button>
    </div>
  );
}

interface MergeConfirmProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  title: string;
  target: Persona;
  materials: Persona[];
  resultLevel: number;
  children: ReactNode;
}

// 한 마리 합치기 창(MergePersona)과 같은 미리보기로 확인받는다
function MergeConfirm({
  isOpen,
  onClose,
  onConfirm,
  title,
  target,
  materials,
  resultLevel,
  children,
}: MergeConfirmProps) {
  const t = useTranslations('Mypage.Merge');
  const [isMerging, setIsMerging] = useState(false);

  const confirm = async () => {
    setIsMerging(true);
    await onConfirm();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isMerging && onClose()}>
      <Dialog.Content size="md">
        <Dialog.Title>{title}</Dialog.Title>
        <MergePreview
          targetPersona={target}
          materialPersona={materials[0]}
          materialCount={materials.length}
          resultLevel={resultLevel}
          className="justify-center gap-[20px]"
        />
        <Dialog.Description>{children}</Dialog.Description>
        <Dialog.Footer>
          <Button variant="secondary" onClick={onClose} disabled={isMerging}>
            {t('cancel')}
          </Button>
          <Button onClick={confirm} disabled={isMerging}>
            {t('merge')}
          </Button>
        </Dialog.Footer>
        {isMerging && <SpinningLoader />}
      </Dialog.Content>
    </Dialog>
  );
}
