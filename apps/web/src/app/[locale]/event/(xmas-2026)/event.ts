export const XMAS_2026 = {
  code: 'XMAS_2026',
  bonusCode: 'XMAS_2026_STAR_BONUS',
  // 서버 Xmas2026Draw.END_AT 과 같은 시각
  endAt: new Date('2026-12-31T23:59:59+09:00'),
} as const;

export type XmasPet = 'GINGERBREAD' | 'GINGERBREAD_SMILE' | 'GINGERBREAD_DOT' | 'GINGERBREAD_ICING' | 'POLAR_BEAR';
export type Rarity = 'common' | 'uncommon' | 'rare' | 'legendary';

export const XMAS_PETS: readonly { type: XmasPet; rate: number; rarity: Rarity }[] = [
  { type: 'GINGERBREAD', rate: 50, rarity: 'common' },
  { type: 'GINGERBREAD_SMILE', rate: 30, rarity: 'common' },
  { type: 'GINGERBREAD_DOT', rate: 15, rarity: 'uncommon' },
  { type: 'GINGERBREAD_ICING', rate: 4, rarity: 'rare' },
  { type: 'POLAR_BEAR', rate: 1, rarity: 'legendary' },
];

export type DrawPhase = 'guest' | 'ready' | 'bonus' | 'done' | 'ended';

export function getDrawPhase({
  signedIn,
  usedCodes,
  now,
}: {
  signedIn: boolean;
  usedCodes: string[];
  now: Date;
}): DrawPhase {
  if (now > XMAS_2026.endAt) return 'ended';
  if (!signedIn) return 'guest';
  if (!usedCodes.includes(XMAS_2026.code)) return 'ready';
  if (!usedCodes.includes(XMAS_2026.bonusCode)) return 'bonus';
  return 'done';
}

const EVENT_CODES: string[] = [XMAS_2026.code, XMAS_2026.bonusCode];

export function getDrawnPets(coupons: { code: string; pet?: string | null }[]): string[] {
  return coupons.flatMap((c) => (EVENT_CODES.includes(c.code) && c.pet ? [c.pet] : []));
}

// 공유 링크 유입을 캠페인별로 보려고 붙인다. 사이트 안 이동(마이페이지 등)엔 붙이지 않는다(세션 유입이 덮어써진다).
export function withUtm(url: string, utm: { source: string; medium: string; content?: string }): string {
  const u = new URL(url);
  u.searchParams.set('utm_source', utm.source);
  u.searchParams.set('utm_medium', utm.medium);
  u.searchParams.set('utm_campaign', 'xmas_2026');
  if (utm.content) u.searchParams.set('utm_content', utm.content);
  return u.toString();
}

export const petCaption = (type: string) => {
  const info = XMAS_PETS.find((p) => p.type === type);
  return info ? `${type}${info.rarity === 'legendary' ? ' ★' : ''} ${info.rate}%` : type;
};

// 결과 공유 문구. 끝 줄(tail)은 사이트 언어 메시지(Event.Xmas2026.share-tail)에서 받는다.
export const shareText = (pet: string, tail: string) => `$ ./draw.sh\n> ${petCaption(pet)}\n\n${tail}`;

// 공유 링크 ?pet= 이 목록에 있는 펫이면 그 펫의 OG 카드. 아니면 undefined(레이아웃 기본 이미지).
export const petOgImage = (pet?: string) =>
  XMAS_PETS.some((p) => p.type === pet) ? `/event/${XMAS_2026.code}/og-${pet}.png` : undefined;

// draws.log 의 상대 시각. usedAt·now 는 초(서버가 epoch 초를 준다).
export const drawAgo = (usedAt: number, now: number) => {
  const s = Math.max(0, now - usedAt);
  if (s < 60) return 'now';
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
};
