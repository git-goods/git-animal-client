'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useChangeProductPrice, useDeleteProduct } from '@gitanimals/react-query';
import { Button, Dialog } from '@gitanimals/ui-tailwind';
import { toast } from 'sonner';

import { useInvalidateAuction } from '../useInvalidateAuction';

import { clampPrice, priceInputStyle } from './price';

function EditModal({ isOpen, onClose, productId }: { isOpen: boolean; onClose: () => void; productId?: string }) {
  const t = useTranslations('Shop');
  const invalidateAuction = useInvalidateAuction();

  const [price, setPrice] = useState<number>(0);

  const onSuccess = () => {
    onClose();
    invalidateAuction();
  };

  const { mutate: deleteMutate, isPending: isDeleting } = useDeleteProduct({
    onSuccess,
    onError: () => toast.error(t('delete-product-fail')),
  });

  const { mutate: changePriceMutate, isPending: isChanging } = useChangeProductPrice({
    onSuccess,
    onError: () => toast.error(t('edit-product-fail')),
  });

  const isPending = isDeleting || isChanging;

  const onDelete = () => {
    if (!productId) return;
    deleteMutate(productId);
  };

  const onSave = () => {
    if (!productId) return;
    if (!price) {
      toast.info(t('enter-price'), { position: 'top-center' });
      return;
    }
    changePriceMutate({ id: productId, price: String(price) });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <Dialog.Content>
        <Dialog.Title>{t('edit-product')}</Dialog.Title>
        <input
          className={priceInputStyle}
          placeholder={t('type-price')}
          type="number"
          value={price || ''}
          onChange={(e) => setPrice(clampPrice(Number(e.target.value)))}
        />
        <div className="flex justify-end gap-[8px] w-full">
          <Button onClick={onSave} variant="secondary" size="m" disabled={isPending}>
            {t('save')}
          </Button>
          <Button onClick={onDelete} variant="primary" size="m" disabled={isPending}>
            {t('delete')}
          </Button>
        </div>
      </Dialog.Content>
    </Dialog>
  );
}

export default EditModal;
