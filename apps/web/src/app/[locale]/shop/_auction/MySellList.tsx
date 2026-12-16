'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useIsMobile } from '@gitanimals/react';
import { auctionQueries } from '@gitanimals/react-query';
import { Button } from '@gitanimals/ui-tailwind';
import { useQuery } from '@tanstack/react-query';

import Pagination from '@/components/Pagination/Pagination';

import { ShopTableHeader, ShopTableRow, ShopTableSkeletonRows, tableCss, tbodyCss } from '../_common/ShopTable';

import EditModal from './SellSection/EditModal';

function SellListSection() {
  const t = useTranslations('Shop');
  const isMobile = useIsMobile();
  const [editProductId, setEditProductId] = useState<string>();
  const [currentPage, setCurrentPage] = useState(0);

  const { data } = useQuery({
    ...auctionQueries.myProductsOptions({ pageNumber: currentPage, count: isMobile ? 6 : 10 }),
    placeholderData: (prevData) => prevData,
  });

  return (
    <>
      <div className={tableCss}>
        <ShopTableHeader />
        <div className={tbodyCss}>
          {!data && <ShopTableSkeletonRows />}
          {data?.products.map((product) => (
            <ShopTableRow
              key={product.id}
              personaType={product.persona.personaType}
              personaLevel={product.persona.personaLevel}
              price={product.price}
              rightElement={
                <Button variant="secondary" onClick={() => setEditProductId(product.id)}>
                  {t('edit')}
                </Button>
              }
              mobileRightElement={
                <Button variant="secondary" size="s" onClick={() => setEditProductId(product.id)}>
                  {t('edit')}
                </Button>
              }
            />
          ))}
        </div>
      </div>

      {data && data.pagination.totalPages > 1 && (
        <Pagination {...data.pagination} currentPage={currentPage} onSetPage={setCurrentPage} />
      )}

      <EditModal
        key={editProductId}
        isOpen={Boolean(editProductId)}
        productId={editProductId}
        onClose={() => setEditProductId(undefined)}
      />
    </>
  );
}

export default SellListSection;
