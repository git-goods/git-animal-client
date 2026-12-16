'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useIsMobile } from '@gitanimals/react';
import { auctionQueries } from '@gitanimals/react-query';
import { useQuery } from '@tanstack/react-query';

import Pagination from '@/components/Pagination/Pagination';

import { ShopTableHeader, ShopTableRow, ShopTableSkeletonRows, tableCss, tbodyCss } from '../_common/ShopTable';
import { useSearchOptions } from '../useSearchOptions';

// 2024-12-16T... → 24.12.16
const formatSoldAt = (soldAt: string) => soldAt.slice(2, 10).replace(/-/g, '.');

function HistoryTable() {
  const t = useTranslations('Shop');
  const [currentPage, setCurrentPage] = useState(0);

  const { searchOptions } = useSearchOptions();
  const isMobile = useIsMobile();

  const { data } = useQuery({
    ...auctionQueries.historyOptions({ pageNumber: currentPage, ...searchOptions, count: isMobile ? 6 : 10 }),
    placeholderData: (prevData) => prevData,
  });

  useEffect(
    function 옵션_변경시_페이지_초기화() {
      setCurrentPage(0);
    },
    [searchOptions],
  );

  return (
    <>
      <div className={tableCss}>
        <ShopTableHeader lastColumn={t('date')} />

        <div className={tbodyCss}>
          {!data && <ShopTableSkeletonRows />}
          {data?.products.map((product) => (
            <ShopTableRow
              key={product.id}
              personaType={product.persona.personaType}
              personaLevel={product.persona.personaLevel}
              price={product.price}
              rightElement={formatSoldAt(product.receipt.soldAt)}
              mobileRightElement={
                <span className="glyph15-regular text-white">{formatSoldAt(product.receipt.soldAt)}</span>
              }
            />
          ))}
        </div>
      </div>

      {data && data.pagination.totalPages > 1 && (
        <Pagination {...data.pagination} currentPage={currentPage} onSetPage={setCurrentPage} />
      )}
    </>
  );
}

export default HistoryTable;
