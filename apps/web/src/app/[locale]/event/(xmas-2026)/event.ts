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

const SHARE_TAIL: Record<string, string> = {
  'ko-KR': 'GitHub README에 사는 크리스마스 펫, 12/31까지 무료 1회',
  'en-US': 'Christmas pets that live in your GitHub README. Free draw until 12/31',
};

// 결과 공유 문구. 사이트 언어를 따르고, 모르는 언어는 영어.
export function shareText(pet: string, locale: string): string {
  const info = XMAS_PETS.find((p) => p.type === pet);
  const label = info ? `${pet}${info.rarity === 'legendary' ? ' ★' : ''} ${info.rate}%` : pet;
  return `$ ./draw.sh\n> ${label}\n\n${SHARE_TAIL[locale] ?? SHARE_TAIL['en-US']}`;
}
