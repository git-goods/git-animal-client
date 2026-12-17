import Image from 'next/image';
import { cn } from '@gitanimals/ui-tailwind';

export function SliderArrowButton({
  onClick,
  direction,
  disabled,
  className,
}: {
  onClick: () => void;
  direction: 'prev' | 'next';
  disabled: boolean;
  /** 모바일 위치가 슬라이더마다 달라 쓰는 곳에서 넘긴다 */
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'absolute top-0 bottom-0 m-auto z-floating [&_img]:w-full [&_img]:h-full',
        direction === 'prev' ? 'left-[-62px] rotate-[180deg]' : 'right-[-62px] rotate-[0deg]',
        disabled
          ? 'cursor-not-allowed w-[36px] h-[36px] mobile:w-[24px] mobile:h-[24px]'
          : 'cursor-pointer w-[40px] h-[40px] mobile:w-[26px] mobile:h-[26px]',
        className,
      )}
    >
      {disabled ? (
        <Image src="/icon/circle-arrow-disable.svg" alt="arrow" width={36} height={36} />
      ) : (
        <Image src="/icon/circle-arrow.svg" alt="arrow" width={40} height={40} />
      )}
    </button>
  );
}
