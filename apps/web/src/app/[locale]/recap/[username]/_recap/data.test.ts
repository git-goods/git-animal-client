import { describe, expect, test } from 'vitest';

import { getAnimalKind, getScenes, getStreakIndex, getStreakMonths, parseYmd, toRecap } from './data';
import { emptyRecap, extremeRecap, sampleRecap } from './mock';

const sample = toRecap(sampleRecap);

describe('toRecap', () => {
  test('보기 셋에 정답이 한 번 들어 있다', () => {
    expect([...sample.guesses].sort((a, b) => a - b)).toEqual([642, 1284, 2568]);
  });
  test('같은 종류의 새 펫은 묶어 센다', () => {
    expect(sample.newPetCount).toBe(20);
    expect(sample.newTypes.find((p) => p.type === 'RABBIT')?.count).toBe(2);
  });
  test('0% 펫은 한정, 나머지는 기존 등급표를 따른다', () => {
    expect(sample.rarest).toMatchObject({ tier: 'S+', limited: false });
    expect(toRecap(extremeRecap).rarest).toMatchObject({ tier: 'EX', limited: true });
  });
  test('잔디는 날짜 자리에 놓이고 오지 않은 날은 비어 있다', () => {
    expect(sample.lawn[9][13]).toBe(4); // 10/14 가장 바쁜 날
    expect(sample.lawn[11]).toHaveLength(22);
  });
});

describe('getScenes', () => {
  test('데이터가 다 있으면 11장면', () => expect(getScenes(sample)).toHaveLength(11));
  test('기여도 펫도 없으면 처음과 카드만', () =>
    expect(getScenes(toRecap(emptyRecap))).toEqual(['boot', 'share_card']));
});

describe('getAnimalKind', () => {
  test.each([
    [{ active: 68, weekday: 88, topDay: 24 }, 'steady'],
    [{ active: 5, weekday: 50, topDay: 60 }, 'relaxed'],
    [{ active: 30, weekday: 55, topDay: 35 }, 'weekend'],
    [{ active: 30, weekday: 95, topDay: 35 }, 'burst'],
    [{ active: 40, weekday: 95, topDay: 22 }, 'weekday'],
    [{ active: 40, weekday: 75, topDay: 20 }, 'curious'],
  ])('%o → %s', (rate, kind) => expect(getAnimalKind(rate)).toBe(kind));
});

describe('연속 기여 달력', () => {
  const at = (from: string, to: string) => ({ from: parseYmd(from), to: parseYmd(to) });
  test('한 달 안이면 한 달, 길면 마지막 두 달', () => {
    expect(getStreakMonths(at('2026-03-02', '2026-03-09'))).toEqual([3]);
    expect(getStreakMonths(at('2026-01-01', '2026-12-22'))).toEqual([11, 12]);
  });
  test('달을 넘겨도 며칠째인지 센다', () => {
    const streak = { from: parseYmd('2026-09-22'), to: parseYmd('2026-10-14'), days: 23 };
    expect(getStreakIndex(streak, 10, 14)).toBe(22);
    expect(getStreakIndex(streak, 10, 15)).toBe(-1);
    expect(getStreakIndex(streak, 9, 21)).toBe(-1);
  });
  test('작년에 시작한 연속은 올해 1월만 그리고 날짜를 이어 센다', () => {
    const streak = { from: parseYmd('2025-12-28'), to: parseYmd('2026-01-05'), days: 9 };
    expect(getStreakMonths(streak)).toEqual([1]);
    expect(getStreakIndex(streak, 1, 1)).toBe(4);
    expect(getStreakIndex(streak, 1, 5)).toBe(8);
  });
});
