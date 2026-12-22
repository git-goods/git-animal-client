import type { GetRecapResponse } from '@gitanimals/api';

// 개발 서버의 ?mock=sample|empty 와 테스트에서만 쓴다. 값은 리캡 API(gitanimals#524) 응답 모양.
const pet = (id: number, type: string, level: number, dropRate = '1%', joinedAt = '2026-08-03T04:12:00Z') => ({
  id: String(id),
  type,
  level: String(level),
  grade: 'DEFAULT' as const,
  dropRate,
  joinedAt,
});

const date = (dayOfYear: number) => new Date(Date.UTC(2026, 0, dayOfYear + 1)).toISOString().slice(0, 10);

const days = Array.from({ length: 356 }, (_, i) => {
  const inStreak = i >= 264 && i <= 286;
  return { date: date(i), count: i === 286 ? 31 : inStreak ? 2 + (i % 7) : (i * 7919) % 11 < 4 ? 0 : (i * 31) % 9 };
});

const NEW_PETS =
  'PIG HAMSTER SHIBA TURTLE SLOTH FLAMINGO MALTESE WHITE_CAT MOLE LITTLE_CHICK QUOKKA SLIME_RED SNOWMAN HAMSTER_SANTA LITTLE_CHICK_SANTA RUDOLPH GALCHI_CAT RABBIT RABBIT';

const unicorn = pet(100, 'UNICORN', 12, '0.01%');

export const sampleRecap: GetRecapResponse = {
  username: 'gamja',
  year: 2026,
  contribution: {
    total: 1284,
    lastYearTotal: 1012,
    months: [62, 88, 104, 71, 95, 130, 84, 76, 118, 187, 151, 118],
    busiestDay: { date: '2026-10-14', count: 31 },
    longestStreak: { from: '2026-09-22', to: '2026-10-14', days: 23 },
    activeDayRate: 68,
    weekdayRate: 88,
    topDayOfWeek: { dayOfWeek: 'WEDNESDAY', rate: 24 },
    days,
  },
  pets: {
    newPets: [...NEW_PETS.split(' ').map((type, i) => pet(i, type, 3)), unicorn],
    rarest: unicorn,
    top: [pet(201, 'DESSERT_FOX', 214), pet(202, 'CAPYBARA', 187), pet(203, 'PENGUIN', 152)],
  },
};

export const emptyRecap: GetRecapResponse = {
  username: 'newbie',
  year: 2026,
  contribution: {
    total: 0,
    lastYearTotal: 0,
    months: Array(12).fill(0),
    busiestDay: null,
    longestStreak: null,
    activeDayRate: 0,
    weekdayRate: 0,
    topDayOfWeek: null,
    days: days.map((d) => ({ ...d, count: 0 })),
  },
  pets: { newPets: [], rarest: null, top: [] },
};

// 자리가 넘치기 쉬운 값: 긴 이름, 1년 내내 연속, 큰 숫자, 한정 펫
const LONG = 'x'.repeat(39);
export const extremeRecap: GetRecapResponse = {
  username: LONG,
  year: 2026,
  contribution: {
    ...sampleRecap.contribution,
    total: 123456,
    lastYearTotal: 234567,
    busiestDay: { date: '2026-03-01', count: 1840 },
    longestStreak: { from: '2026-01-01', to: '2026-12-22', days: 356 },
    activeDayRate: 100,
    weekdayRate: 100,
  },
  pets: {
    newPets: Object.keys(Object.fromEntries(NEW_PETS.split(' ').map((t) => [t, t])))
      .concat('UNICORN', 'DESSERT_FOX_COLLABORATOR', 'CAT', 'PENGUIN', 'GOOSE')
      .flatMap((type, i) => [pet(i * 2, type, 1), pet(i * 2 + 1, type, 1)]),
    rarest: pet(300, 'DESSERT_FOX_COLLABORATOR', 1, '0%'),
    top: [pet(301, 'DESSERT_FOX_COLLABORATOR', 98765)],
  },
};
