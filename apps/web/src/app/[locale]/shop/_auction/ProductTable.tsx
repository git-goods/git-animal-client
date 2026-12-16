'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import type { Product } from '@gitanimals/api';
import { useIsMobile } from '@gitanimals/react';
import { auctionQueries, useBuyProduct, useDeleteProduct, userQueries } from '@gitanimals/react-query';
import { Button } from '@gitanimals/ui-tailwind';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import Pagination from '@/components/Pagination/Pagination';
import { useClientUser } from '@/hooks/clientAuth';
import { useGetPersonaTier } from '@/hooks/persona/useGetPersonaDropRate';
import { trackEvent } from '@/lib/analytics';
import { useLoading } from '@/store/loading';
import { ANIMAL_TIER_TEXT_MAP } from '@/utils/animals';

import { ShopTableHeader, ShopTableRow, ShopTableSkeletonRows, tableCss, tbodyCss } from '../_common/ShopTable';
import { useSearchOptions } from '../useSearchOptions';

function ProductTable() {
  const { id: myId } = useClientUser();
  const [currentPage, setCurrentPage] = useState(0);

  const { searchOptions } = useSearchOptions();
  const isMobile = useIsMobile();

  useEffect(
    function 옵션_변경시_페이지_초기화() {
      setCurrentPage(0);
    },
    [searchOptions],
  );

  const { data } = useQuery({
    ...auctionQueries.productsOptions({ pageNumber: currentPage, ...searchOptions, count: isMobile ? 6 : 10 }),
    enabled: Boolean(myId),
    placeholderData: (prevData) => prevData,
  });

  return (
    <>
      <div className={tableCss}>
        <ShopTableHeader />

        <div className={tbodyCss}>
          {!data && <ShopTableSkeletonRows />}
          {data?.products.map((product) => <ProductTableRow product={product} key={product.id} />)}
        </div>
      </div>
      {data && <Pagination {...data.pagination} currentPage={currentPage} onSetPage={setCurrentPage} />}
    </>
  );
}

export default ProductTable;

function ProductTableRow({ product }: { product: Product }) {
  const queryClient = useQueryClient();
  const { id: myId } = useClientUser();
  const { setLoading } = useLoading();
  const t = useTranslations('Shop');

  const productStatus = product.sellerId === myId ? 'MY_SELLING' : product.paymentState;
  const petTier = useGetPersonaTier(product.persona.personaType);

  const { mutate: buyProduct, isPending: isBuying } = useBuyProduct({
    onSuccess: () => {
      toast.success(t('buy-product-success'), {
        duration: 1000,
      });

      trackEvent('click_auction_buy', {
        pet_name: product.persona.personaType,
        pet_price: product.price,
        pet_level: product.persona.personaLevel,
        pet_grade: ANIMAL_TIER_TEXT_MAP[petTier],
        seller_id: product.sellerId,
      });

      queryClient.invalidateQueries({ queryKey: auctionQueries.productsKey() });
      // 유저 쿼리 invalidate → useSyncAnalyticsUser가 갱신된 포인트를 사용자 속성으로 재동기화
      queryClient.invalidateQueries({ queryKey: userQueries.allKey() });
    },
    onSettled: () => {
      setLoading(false);
    },
  });

  const { mutate: deleteProduct } = useDeleteProduct({
    onSuccess: () => {
      toast.success(t('delete-product-success'), {
        duration: 1000,
      });

      queryClient.invalidateQueries({ queryKey: auctionQueries.productsKey() });
    },
    onSettled: () => {
      setLoading(false);
    },
    onError: () => {
      toast.error(t('delete-product-fail'), {
        duration: 1000,
      });
    },
  });

  const onAction = (id: Product['id']) => {
    if (isBuying) return;
    setLoading(true);

    if (productStatus === 'MY_SELLING') {
      deleteProduct(id);
      return;
    }

    if (product.paymentState === 'ON_SALE') {
      buyProduct({ productId: id });
    }
  };

  return (
    <ShopTableRow
      personaType={product.persona.personaType}
      personaLevel={product.persona.personaLevel}
      price={product.price}
      rightElement={
        <Button variant="secondary" onClick={() => onAction(product.id)}>
          {t(productStatus === 'MY_SELLING' ? 'cancel' : 'buy')}
        </Button>
      }
      mobileRightElement={
        <Button variant="secondary" size="s" onClick={() => onAction(product.id)}>
          {t(productStatus === 'MY_SELLING' ? 'cancel' : isBuying ? 'buying' : 'buy')}
        </Button>
      }
    />
  );
}
