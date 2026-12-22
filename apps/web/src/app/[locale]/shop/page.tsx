import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import GNB from '@/components/GNB/GNB';

import { ShopBackgroundSection } from './_background/ShopBackgroundSection';
import { ShopNav } from './_common/ShopNav';
import { AuctionSection } from './_auction';
import { PetGotcha } from './_petGotcha';
import type { TabType } from './type';
import { TABS } from './type';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('page');

  return {
    title: t('shop'),
  };
}

async function ShopPage({
  searchParams,
}: {
  searchParams: {
    tab: TabType | undefined;
  };
}) {
  const searchParamsTab = searchParams.tab ?? 'products';

  // NOTE: 탭이 없을 때는 기본값으로 products를 사용
  if (!TABS.includes(searchParamsTab)) {
    return notFound();
  }

  return (
    // 왼쪽 위 포인트·목차 상자(ShopNav)가 차지하는 폭. 경매 판은 이만큼 비켜 놓는다(1024px 이하는 상자가 작아져 판이 그 아래로 간다)
    <div className="[--shop-aside:256px] tablet:[--shop-aside:16px]">
      <GNB />
      <ShopNav />
      <main>
        <PetGotcha />
        <AuctionSection selectedTab={searchParamsTab} />
        <ShopBackgroundSection />
      </main>
    </div>
  );
}

export default ShopPage;
