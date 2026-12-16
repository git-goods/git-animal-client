/* eslint-disable @next/next/no-img-element */
import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { Persona } from '@gitanimals/api';
import { useIsMobile } from '@gitanimals/react';
import { useRegisterProduct } from '@gitanimals/react-query';
import { Button, cn, Dialog } from '@gitanimals/ui-tailwind';
import { snakeToTitleCase } from '@gitanimals/util-common';
import { toast } from 'sonner';

import { useClientUser } from '@/hooks/clientAuth';
import { useGetPersonaTier } from '@/hooks/persona/useGetPersonaDropRate';
import { trackEvent } from '@/lib/analytics';
import { ANIMAL_TIER_TEXT_MAP } from '@/utils/animals';
import { getPersonaImage } from '@/utils/image';

import { rowStyle, ShopTableHeader, ShopTableMobileRow, tableCss } from '../../_common/ShopTable';
import { useInvalidateAuction } from '../useInvalidateAuction';

import { clampPrice, priceInputStyle } from './price';

interface Props {
  item: Persona;
  initPersona: () => void;
}

function SellInputRow({ item, initPersona }: Props) {
  const t = useTranslations('Shop');
  const isMobile = useIsMobile();
  const [price, setPrice] = useState<number>();
  const [isSellPriceModalOpen, setIsSellPriceModalOpen] = useState(false);

  const invalidateAuction = useInvalidateAuction();
  const { id: myId } = useClientUser();

  const personaTier = useGetPersonaTier(item.type);

  const { mutate, isPending } = useRegisterProduct({
    onSuccess: (_data, variables) => {
      invalidateAuction();

      trackEvent('click_pet_sell', {
        pet_name: item.type,
        pet_price: variables.price,
        pet_grade: ANIMAL_TIER_TEXT_MAP[personaTier],
        pet_level: Number(item.level),
        page_name: 'shop',
        location: 'auction_my_pet',
        seller_id: String(myId),
      });

      initPersona();
      setPrice(undefined);

      toast.success(t('register-product-success'));
    },
    onError: () => toast.error(t('sell-product-fail')),
  });

  const sell = (sellPrice?: number) => {
    if (isPending) return;
    if (!sellPrice) {
      toast.error(t('enter-price'));
      return;
    }
    mutate({ personaId: item.id, price: sellPrice });
  };

  if (isMobile) {
    return (
      <>
        <SellPriceModal isOpen={isSellPriceModalOpen} onClose={() => setIsSellPriceModalOpen(false)} onAction={sell} />
        <ShopTableMobileRow
          personaType={item.type}
          personaLevel={Number(item.level)}
          rightElement={
            <Button variant="secondary" size="s" onClick={() => setIsSellPriceModalOpen(true)}>
              {t('sell')}
            </Button>
          }
        />
      </>
    );
  }

  return (
    <div className={tableCss}>
      <ShopTableHeader />

      <div className={cn(rowStyle, 'row')}>
        {personaTier && (
          <>
            <div>
              <img src={getPersonaImage(item.type)} alt={item.type} width={60} height={67} />
            </div>
            <div>{snakeToTitleCase(item.type)}</div>
            <div>{ANIMAL_TIER_TEXT_MAP[personaTier]}</div>
            <div>{item.level}</div>
            <div>
              <input
                className={inputStyle}
                inputMode="numeric"
                placeholder={t('price-you-want')}
                value={price ?? ''}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  if (!Number.isNaN(value)) setPrice(clampPrice(value));
                }}
              />
            </div>
            <Button variant="secondary" onClick={() => sell(price)} disabled={isPending}>
              {t('sell')}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export default SellInputRow;

function SellPriceModal({
  isOpen,
  onClose,
  onAction,
}: {
  isOpen: boolean;
  onClose: () => void;
  onAction: (price: number) => void;
}) {
  const [sellPrice, setSellPrice] = useState<number>();
  const t = useTranslations('Shop');

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <Dialog.Content>
        <Dialog.Title>{t('sell-price-modal-title')}</Dialog.Title>
        <input
          className={priceInputStyle}
          placeholder={t('type-price')}
          type="number"
          value={sellPrice || ''}
          onChange={(e) => setSellPrice(clampPrice(Number(e.target.value)))}
        />
        <div className="flex justify-end gap-[8px] w-full">
          <Button onClick={onClose} variant="secondary" size="m">
            {t('cancel')}
          </Button>
          <Button onClick={() => sellPrice && onAction(sellPrice)} variant="primary" size="m" disabled={!sellPrice}>
            {t('sell')}
          </Button>
        </div>
      </Dialog.Content>
    </Dialog>
  );
}

const inputStyle =
  'glyph20-regular w-full h-full min-h-[64px] text-[20px] font-bold border-none outline-none placeholder:glyph20-regular placeholder:text-white-alpha-25 [&::-webkit-outer-spin-button]:[-webkit-appearance:none] [&::-webkit-outer-spin-button]:m-0 [&::-webkit-inner-spin-button]:[-webkit-appearance:none] [&::-webkit-inner-spin-button]:m-0';
