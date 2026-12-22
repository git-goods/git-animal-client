import Image from 'next/image';
import { cn } from '@gitanimals/ui-tailwind';

// 이벤트 페이지 전용 PNG(140×140). static.gitanimals.org 업로드와 무관하게 보이도록 public 에 둔다.
export function PetImg({ type, size, className }: { type: string; size: number; className?: string }) {
  return (
    <Image
      className={cn('block select-none [image-rendering:pixelated]', className)}
      src={`/event/XMAS_2026/pets/${type}.png`}
      alt={type}
      width={size}
      height={size}
      unoptimized
      draggable={false}
    />
  );
}
