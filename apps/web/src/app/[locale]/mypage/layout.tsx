import { cn } from '@gitanimals/ui-tailwind';

import GNB from '@/components/GNB/GNB';

import { MypageHeader } from './MypageHeader';

async function MypageLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={containerStyle}>
      <GNB />
      <div className={mainStyle}>
        <MypageHeader />
        {children}
      </div>
    </div>
  );
}

export default MypageLayout;

const containerStyle = 'min-h-screen h-fit bg-green-500';

const mainStyle = cn('relative z-aboveDefault flex flex-col min-h-[var(--main-min-height)]');
