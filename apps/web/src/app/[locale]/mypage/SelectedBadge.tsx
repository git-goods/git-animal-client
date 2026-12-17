import { Check } from 'lucide-react';

// 고른 펫 카드·배경 썸네일 오른쪽 위의 레몬 체크
export function SelectedBadge() {
  return (
    <span
      className="absolute top-[6px] right-[6px] w-[18px] h-[18px] rounded-full grid place-items-center bg-brand-canary text-black shadow-[0_1px_2px_rgba(0,0,0,0.25)]"
      aria-hidden
    >
      <Check size={11} strokeWidth={4} />
    </span>
  );
}
