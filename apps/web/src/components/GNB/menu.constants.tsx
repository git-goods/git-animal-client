import type { ReactNode } from 'react';
import { GamepadIcon, HouseIcon, ShoppingCartIcon, TreePineIcon } from 'lucide-react';

import { XMAS_2026 } from '@/app/[locale]/event/(xmas-2026)/event';

export interface NavMenu {
  label: string;
  href: string;
  isExternal?: boolean;
  icon: ReactNode;
}

export const LOGIN_NAV_MENU_LIST: NavMenu[] = [
  {
    label: 'shop',
    href: '/shop',
    icon: <ShoppingCartIcon size={20} color="#9295A1" />,
  },
  {
    label: 'guild',
    href: '/guild',
    icon: <HouseIcon size={20} color="#9295A1" />,
  },
  {
    label: 'game',
    href: '/game',
    icon: <GamepadIcon size={20} color="#9295A1" />,
  },
] as const;

// 로그인 여부와 무관하게 보이는 메뉴. 크리스마스 이벤트는 마감(12/31)까지만.
// ponytail: 모듈을 읽을 때 한 번 판단한다. 마감 직후 열린 탭엔 남지만 이벤트 페이지가 종료 화면을 보여 준다
export const NON_LOGIN_NAV_MENU_LIST: NavMenu[] =
  Date.now() < XMAS_2026.endAt.getTime()
    ? [{ label: 'event', href: `/event/${XMAS_2026.code}`, icon: <TreePineIcon size={20} color="#9295A1" /> }]
    : [];
