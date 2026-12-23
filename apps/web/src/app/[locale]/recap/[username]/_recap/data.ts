import type { GetRecapResponse } from '@gitanimals/api';

import { ANIMAL_TIER_TEXT_MAP, getAnimalTierInfo } from '@/utils/animals';
import { formatTypeName } from '@/utils/typeName';

export const RECAP_YEAR = 2026;

const DAY_MS = 86_400_000;

type YMD = { y: number; m: number; d: number };

// new Date('2026-10-14') 는 로컬 시간대에서 하루 밀릴 수 있어 문자열을 직접 자른다. 서버 날짜 경계는 UTC.
export const parseYmd = (date: string): YMD => {
  const [y, m, d] = date.slice(0, 10).split('-').map(Number);
  return { y, m, d };
};
const dayNumber = ({ y, m, d }: YMD) => Date.UTC(y, m - 1, d) / DAY_MS;

export type AnimalKind = 'steady' | 'relaxed' | 'weekend' | 'burst' | 'weekday' | 'curious';

export const KIND_PET: Record<AnimalKind, string> = {
  steady: 'CAPYBARA',
  relaxed: 'SLOTH',
  weekend: 'CAT',
  burst: 'RABBIT',
  weekday: 'PENGUIN',
  curious: 'QUOKKA',
};

// 위에서부터 먼저 맞는 유형 하나. 고르게 기여하면 주말은 약 29%, 한 요일은 약 14% 다.
export function getAnimalKind(rate: { active: number; weekday: number; topDay: number }): AnimalKind {
  if (rate.active >= 60) return 'steady';
  if (rate.active < 10) return 'relaxed';
  if (100 - rate.weekday >= 40) return 'weekend';
  if (rate.topDay >= 30) return 'burst';
  if (rate.weekday >= 90) return 'weekday';
  return 'curious';
}

// 잔디 0~4 단계. 1~3 은 기여한 날을 많고 적음으로 셋으로 나눈 것, 4 는 가장 바쁜 하루.
function toLawn(days: { date: string; count: number }[], busiest?: string): number[][] {
  const active = days.flatMap((d) => (d.count > 0 ? [d.count] : [])).sort((a, b) => a - b);
  const low = active[Math.floor(active.length / 3)];
  const high = active[Math.floor((active.length * 2) / 3)];
  const lawn: number[][] = Array.from({ length: 12 }, () => []);
  days.forEach(({ date, count }) => {
    const { m, d } = parseYmd(date);
    lawn[m - 1][d - 1] = date === busiest ? 4 : count === 0 ? 0 : count <= low ? 1 : count <= high ? 2 : 3;
  });
  return lawn;
}

export function toRecap({ username, year, contribution: c, pets }: GetRecapResponse) {
  const guesses = [Math.round(c.total / 2), c.total, c.total * 2];
  // 정답 자리가 늘 같지 않게 사람마다 돌린다(새로고침해도 같은 자리)
  const shift = c.total % 3;

  const newTypes = new Map<string, number>();
  pets.newPets.forEach(({ type }) => newTypes.set(type, (newTypes.get(type) ?? 0) + 1));

  const streak = c.longestStreak && {
    days: c.longestStreak.days,
    from: parseYmd(c.longestStreak.from),
    to: parseYmd(c.longestStreak.to),
  };
  const kind = getAnimalKind({
    active: c.activeDayRate,
    weekday: c.weekdayRate,
    topDay: c.topDayOfWeek?.rate ?? 0,
  });

  return {
    username,
    year,
    total: c.total,
    lastYear: c.lastYearTotal,
    perDay: c.total / Math.max(1, c.days.length),
    dayCount: c.days.length,
    months: c.months,
    bestMonth: c.months.indexOf(Math.max(...c.months)),
    guesses: [...guesses.slice(shift), ...guesses.slice(0, shift)],
    busiest: c.busiestDay && { date: parseYmd(c.busiestDay.date), count: c.busiestDay.count },
    streak,
    newPetCount: pets.newPets.length,
    newTypes: Array.from(newTypes, ([type, count]) => ({ type, count })),
    rarest: pets.rarest && {
      type: pets.rarest.type,
      name: formatTypeName(pets.rarest.type),
      dropRate: pets.rarest.dropRate,
      tier: ANIMAL_TIER_TEXT_MAP[getAnimalTierInfo(parseFloat(pets.rarest.dropRate))],
      // 0% 는 뽑기로 나오지 않는 콜라보·이벤트 펫
      limited: parseFloat(pets.rarest.dropRate) === 0,
      joined: parseYmd(pets.rarest.joinedAt),
    },
    top: pets.top.map(({ type, level }) => ({ type, name: formatTypeName(type), level: Number(level) })),
    kind,
    rates: { active: c.activeDayRate, weekday: c.weekdayRate, topDay: c.topDayOfWeek },
    lawn: toLawn(c.days, c.busiestDay?.date),
  };
}

export type Recap = ReturnType<typeof toRecap>;

export type SceneId =
  | 'boot'
  | 'guess'
  | 'diff'
  | 'year'
  | 'busiest'
  | 'streak'
  | 'new_pets'
  | 'rarest'
  | 'top_pet'
  | 'whoami'
  | 'share_card';

// 보여 줄 값이 없는 장면은 빼고 이어 붙인다
export function getScenes(r: Recap): SceneId[] {
  const has: Record<SceneId, boolean> = {
    boot: true,
    guess: r.total >= 2, // 1 이면 보기(절반·정답·두 배)가 겹친다
    diff: r.total > 0 || r.lastYear > 0,
    year: r.total > 0,
    busiest: !!r.busiest,
    streak: !!r.streak && r.streak.days >= 2,
    new_pets: r.newPetCount > 0,
    rarest: !!r.rarest,
    top_pet: r.top.length > 0,
    whoami: r.total > 0,
    share_card: true,
  };
  return (Object.keys(has) as SceneId[]).filter((id) => has[id]);
}

/** 연속 기여 달력에 보여 줄 달. 두 달까지만 그릴 자리가 있어 길면 마지막 두 달. */
export function getStreakMonths({ from, to }: { from: YMD; to: YMD }): number[] {
  // 작년 12월에 시작해 1월에 끝난 연속은 작년 달력을 그릴 수 없어 1월만 보여 준다
  return (from.y === to.y && from.m === to.m) || to.m === 1 ? [to.m] : [to.m - 1, to.m];
}

/** 연속 기여의 며칠째인지(0부터). 달력은 끝난 해(to.y) 기준. 기간 밖이면 -1. */
export function getStreakIndex({ from, to, days }: { from: YMD; to: YMD; days: number }, m: number, d: number): number {
  const index = dayNumber({ y: to.y, m, d }) - dayNumber(from);
  return index >= 0 && index < days ? index : -1;
}

export const getRecapUrl = (origin: string, locale: string, username: string, source: string) => {
  const url = new URL(`/${locale}/recap/${encodeURIComponent(username)}`, origin);
  url.searchParams.set('utm_source', source);
  url.searchParams.set('utm_medium', 'share');
  url.searchParams.set('utm_campaign', `recap_${RECAP_YEAR}`);
  return url.toString();
};
