import { cn } from '@gitanimals/ui-tailwind';

import GNB from '@/components/GNB/GNB';

import { MypageHeader } from './MypageHeader';

async function MypageLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={containerStyle}>
      <GNB />
      <div className={mainStyle}>
        <MypageHeader />
        <div className={folderStyle}>{children}</div>
      </div>
    </div>
  );
}

export default MypageLayout;

const containerStyle = 'min-h-screen h-fit bg-green-500';

const mainStyle = cn('relative z-aboveDefault flex flex-col min-h-[var(--main-min-height)]');

// 고른 탭(MypageHeader)과 이어지는 판. 왼쪽 위는 첫 탭이 붙으므로 각지게 둔다
const folderStyle = cn(
  'flex flex-col flex-1 mx-[16px] mb-[16px] rounded-[20px] rounded-tl-none bg-black-alpha-10',
  'mobile:mx-0 mobile:mb-0 mobile:rounded-none mobile:bg-transparent',
);
