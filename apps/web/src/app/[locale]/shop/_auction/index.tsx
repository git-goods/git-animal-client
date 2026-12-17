import { type ReactNode } from 'react';
import { cn } from '@gitanimals/ui-tailwind';

import { customScrollStyle } from '@/styles/scrollStyle';

import type { TabType } from '../type';

import SellSection from './SellSection/SellSection';
import { Background } from './Background';
import { DefaultTabRight } from './DefaultTabRight';
import HistoryTable from './HistoryTable';
import SellListSection from './MySellList';
import ProductTable from './ProductTable';
import Tab from './Tab';

interface Props {
  selectedTab: TabType;
}

const TAB_CONTENT: Record<TabType, ReactNode> = {
  products: <ProductTable />,
  history: <HistoryTable />,
  sell: <SellSection />,
  sellList: <SellListSection />,
};

const TAB_RIGHT_ELEMENT: Record<TabType, ReactNode> = {
  products: <DefaultTabRight />,
  history: <DefaultTabRight />,
  sell: null,
  sellList: null,
};

export function AuctionSection({ selectedTab }: Props) {
  return (
    <section className="relative flex flex-col items-center pt-[120px] pl-[var(--shop-aside)] pr-[20px] pb-[354px] w-full bg-[linear-gradient(180deg,#000_0%,#004875_38.51%,#005B93_52.46%,#006FB3_73.8%,#0187DB_100%)] mobile:pt-[40px] mobile:pr-[16px] mobile:pb-[80px]">
      <h2 className="glyph82-bold text-white mb-[80px] mobile:glyph48-bold mobile:mb-[40px]">Auction</h2>

      <div id="auction" className={panelStyle}>
        <Tab selectedTab={selectedTab} rightElement={TAB_RIGHT_ELEMENT[selectedTab]} />
        <div key={selectedTab} className={cn(contentStyle, customScrollStyle)}>
          {TAB_CONTENT[selectedTab]}
        </div>
      </div>

      <Background />
    </section>
  );
}

// 목차로 오면 GNB 아래에 판이 한 화면으로 들어온다(모바일은 목차 알약 아래). 표는 판 안에서 스크롤
const panelStyle = cn(
  'flex flex-col w-full max-w-[1120px] z-floating rounded-[16px] bg-white-alpha-10 backdrop-blur-[7px] p-[32px]',
  'h-[calc(100dvh-var(--header-height)-32px)] min-h-[480px] scroll-mt-[calc(var(--header-height)+16px)] tablet:scroll-mt-[calc(var(--header-height)+56px)]',
  'mobile:h-auto mobile:min-h-0 mobile:bg-none mobile:backdrop-blur-none mobile:p-0 mobile:pb-[12px]',
);

const contentStyle = 'flex flex-col flex-1 min-h-0 overflow-y-auto mobile:overflow-visible';
