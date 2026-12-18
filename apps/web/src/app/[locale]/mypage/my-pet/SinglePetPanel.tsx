'use client';

import { useCallback, useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { dropPet, type Persona } from '@gitanimals/api';
import { userQueries } from '@gitanimals/react-query';
import { Button, Checkbox, Dialog, Label } from '@gitanimals/ui-tailwind';
import { snakeToTitleCase } from '@gitanimals/util-common';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { overlay } from 'overlay-kit';
import { toast } from 'sonner';

import { LOCAL_STORAGE_KEY } from '@/constants/storage';
import { useClientUser } from '@/hooks/clientAuth';
import { trackEvent } from '@/lib/analytics';
import { ANIMAL_TIER_TEXT_MAP, getAnimalTierInfo } from '@/utils/animals';
import { getPersonaImage } from '@/utils/image';

import { EvolutionPersona } from './(evolution)';
import { MergePersona } from './(merge)';

interface SinglePetPanelProps {
  currentPersona: Persona;
  reset: () => void;
}

export function SinglePetPanel({ currentPersona, reset }: SinglePetPanelProps) {
  const queryClient = useQueryClient();

  const t = useTranslations('Shop');
  const { id: myId } = useClientUser();
  const [sellPersonaId, setSellPersonaId] = useState<string | null>(null);
  const { setDoNotShowAgain, isChecked: isDoNotShowAgain } = useDoNotShowAgain();

  const { mutate: dropPetMutation } = useMutation({
    mutationFn: (personaId: string) => dropPet({ personaId }),
    onSuccess: (data) => {
      toast.success((t('pet-sold') as string).replace('[money]', data.givenPoint.toString()));
      queryClient.invalidateQueries({ queryKey: userQueries.allKey() });

      trackEvent('click_pet_sell', {
        pet_name: currentPersona.type,
        pet_price: 100,
        pet_grade: ANIMAL_TIER_TEXT_MAP[getAnimalTierInfo(Number(currentPersona.dropRate.replace('%', '')))],
        pet_level: Number(currentPersona.level),
        page_name: 'mypage',
        location: 'my_pet',
        seller_id: String(myId),
      });

      setSellPersonaId(null);
      reset();
    },
    onError: () => {
      toast.error(t('sell-product-fail'));
    },
  });

  const isEvolutionAble = currentPersona.isEvolutionable;

  const onSellClick = async () => {
    if (isDoNotShowAgain) {
      dropPetMutation(currentPersona.id);
    } else {
      setSellPersonaId(currentPersona.id);
    }
  };

  const onSellAction = async (isDoNotShowAgain: boolean) => {
    if (!sellPersonaId) return;
    dropPetMutation(sellPersonaId);
    if (isDoNotShowAgain) {
      setDoNotShowAgain(true);
    }
  };

  const onMergeClick = () => {
    trackEvent('click_pet_merge', { pet_name: currentPersona.type, page_name: 'mypage', location: 'my_pet' });
    overlay.open(({ isOpen, close }) => (
      <MergePersona key={currentPersona.id} isOpen={isOpen} onClose={() => close()} targetPersona={currentPersona} />
    ));
  };

  const onEvolutionClick = () => {
    trackEvent('click_pet_evolution', { pet_name: currentPersona.type, page_name: 'mypage', location: 'my_pet' });
    overlay.open(({ isOpen, close }) => (
      <EvolutionPersona
        key={currentPersona.id}
        isOpen={isOpen}
        onClose={() => close()}
        targetPersona={currentPersona}
      />
    ));
  };

  const tier = ANIMAL_TIER_TEXT_MAP[getAnimalTierInfo(Number(currentPersona.dropRate.replace('%', '')))];

  return (
    <div className={panelStyle}>
      <Image
        src={getPersonaImage(currentPersona.type)}
        alt={currentPersona.type}
        width={96}
        height={96}
        className="[image-rendering:pixelated] mobile:w-[48px] mobile:h-[48px]"
      />
      <div className="flex flex-col items-center mobile:items-start">
        <b className="glyph18-bold">{snakeToTitleCase(currentPersona.type)}</b>
        <span className="glyph14-regular text-white-alpha-75">
          {t('grade')} {tier} · Lv.{currentPersona.level}
        </span>
      </div>
      <div className="flex flex-col gap-[8px] self-stretch mobile:w-full mobile:flex-row mobile:[&>button]:flex-1 mobile:[&>button]:whitespace-nowrap mobile:[&>button]:px-[8px]">
        <Button variant="secondary" size="s" onClick={onSellClick}>
          {t('sell')} (100P)
        </Button>
        <Button variant="secondary" size="s" onClick={onMergeClick}>
          {t('merge')}
        </Button>
        <Button variant="secondary" size="s" onClick={onEvolutionClick} disabled={!isEvolutionAble}>
          {t('evolution')}
        </Button>
      </div>

      <SellConfirmDialog
        isOpen={Boolean(sellPersonaId)}
        onConfirm={onSellAction}
        onClose={() => setSellPersonaId(null)}
      />
    </div>
  );
}

const panelStyle = 'flex flex-col items-center gap-[12px] text-white mobile:flex-row mobile:flex-wrap';

const DO_NOT_SHOW_AGAIN_KEY = LOCAL_STORAGE_KEY.isDoNotShowAgain;

const useDoNotShowAgain = () => {
  const [isChecked, setIsChecked] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(DO_NOT_SHOW_AGAIN_KEY) === 'true';
  });

  const setDoNotShowAgain = useCallback((value: boolean) => {
    setIsChecked(value);
    if (typeof window === 'undefined') return;
    localStorage.setItem(DO_NOT_SHOW_AGAIN_KEY, value.toString());
  }, []);

  return {
    isChecked,
    setDoNotShowAgain,
  };
};

function SellConfirmDialog({
  onConfirm,
  onClose,
  isOpen,
}: {
  onConfirm: (isDoNotShowAgain: boolean) => Promise<void>;
  onClose: () => void;
  isOpen: boolean;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const t = useTranslations();
  const [isDoNotShowAgain, setIsDoNotShowAgain] = useState(false);

  const confirmDialog = async () => {
    if (isLoading) return;

    setIsLoading(true);
    await onConfirm(isDoNotShowAgain);
    setIsLoading(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <Dialog.Content size="screen">
        <Dialog.Title>{t('Shop.sell-confirm')}</Dialog.Title>
        <Dialog.Description>
          <p>{t('Shop.sell-confirm-description')}</p>
        </Dialog.Description>
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-2">
            <Checkbox id="do-not-show-again" onClick={() => setIsDoNotShowAgain(!isDoNotShowAgain)} />
            <Label htmlFor="do-not-show-again" className="whitespace-nowrap">
              {t('Shop.sell-confirm-checkbox')}
            </Label>
          </div>
          <div className="flex w-full justify-end gap-[8px]">
            <Button onClick={onClose} variant="secondary" size="m">
              {t('Common.close')}
            </Button>
            <Button onClick={confirmDialog} variant="primary" size="m" disabled={isLoading}>
              {isLoading ? t('Common.processing') : t('Common.confirm')}
            </Button>
          </div>
        </div>
      </Dialog.Content>
    </Dialog>
  );
}
