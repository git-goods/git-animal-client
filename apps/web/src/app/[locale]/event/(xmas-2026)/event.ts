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
