/* eslint-disable @next/next/no-img-element */
'use client';

import { useTranslations } from 'next-intl';
import { dropPets, type Persona } from '@gitanimals/api';
import { userQueries } from '@gitanimals/react-query';
import { Button, cn } from '@gitanimals/ui-tailwind';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { useDialog } from '@/components/Global/useDialog';
import { AnimalTier } from '@/constants/animalTier';
import { trackEvent } from '@/lib/analytics';
import { getAnimalTierInfo } from '@/utils/animals';
import { getPersonaImage } from '@/utils/image';

export const BULK_SELL_MAX = 100;
const SELL_POINT = 100;

// 서버는 보이는 펫도 그냥 지우므로 여러 마리 팔기에서 뺀다.
export const isBulkSellable = (persona: Persona) =>
  !persona.visible && !persona.appVisible && persona.grade !== 'COLLABORATOR' && !persona.isEvolutionable;

const isRare = (persona: Persona) => {
  const tier = getAnimalTierInfo(Number(persona.dropRate.replace('%', '')));
  return tier === AnimalTier.EX || tier === AnimalTier.S_PLUS;
};

interface BulkSellPanelProps {
  selected: Map<string, Persona>;
  onChange: (next: Map<string, Persona>) => void;
}

export function BulkSellPanel({ selected, onChange }: BulkSellPanelProps) {
  const t = useTranslations('Mypage.Cleanup');
  const queryClient = useQueryClient();
  const { showDialog } = useDialog();

  const pets = [...selected.values()];
  const sellable = pets.filter(isBulkSellable);
  const excluded = pets.length - sellable.length;

  const sell = async () => {
    const { success, errors } = await dropPets({ personaIds: sellable.map((p) => p.id) });
    const point = success.reduce((sum, r) => sum + r.givenPoint, 0);

    trackEvent('click_pet_bulk_sell', {
      count: success.length,
      fail_count: errors.length,
      page_name: 'mypage',
      location: 'my_pet',
    });
    queryClient.invalidateQueries({ queryKey: userQueries.allKey() });
    onChange(new Map());

    if (success.length > 0) toast.success(t('result', { count: success.length, point }));
    if (errors.length > 0) toast.error(t('result-fail', { count: errors.length }));
  };

  const onSellClick = () => {
    const rareCount = sellable.filter(isRare).length;

    showDialog({
      title: t('confirm-title', { count: sellable.length }),
      description: (
        <>
          <span className="block">{t('confirm-desc', { point: sellable.length * SELL_POINT })}</span>
          {rareCount > 0 && <span className="block text-brand-canary">{t('rare-warning', { count: rareCount })}</span>}
        </>
      ),
      onConfirm: sell,
    });
  };

  const sellButton = (
    <Button size="s" onClick={onSellClick} disabled={sellable.length === 0}>
      {t('sell', { point: sellable.length * SELL_POINT })}
    </Button>
  );
  const excludedText = excluded > 0 && (
    <span className="glyph12-regular text-white-alpha-50">{t('excluded', { count: excluded })}</span>
  );

  return (
    <div className="flex flex-col gap-[12px] text-white min-h-0">
      <b className="glyph18-bold">{t('selected', { count: selected.size, max: BULK_SELL_MAX })}</b>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(40px,1fr))] gap-[4px] overflow-y-auto min-h-0 max-h-[240px] mobile:hidden">
        {pets.map((p) => (
          <img
            key={p.id}
            src={getPersonaImage(p.type)}
            alt=""
            width={40}
            height={40}
            className={cn('[image-rendering:pixelated]', !isBulkSellable(p) && 'opacity-30')}
          />
        ))}
      </div>
      {excludedText}
      {sellButton}
    </div>
  );
}
