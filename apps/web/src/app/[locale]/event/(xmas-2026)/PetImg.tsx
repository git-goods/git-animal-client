import Image from 'next/image';

// 이벤트 페이지 전용 PNG(140×140). static.gitanimals.org 업로드와 무관하게 보이도록 public 에 둔다.
export function PetImg({ type, size }: { type: string; size: number }) {
  return (
    <Image
      className="pet"
      src={`/event/XMAS_2026/pets/${type}.png`}
      alt={type}
      width={size}
      height={size}
      unoptimized
    />
  );
}
