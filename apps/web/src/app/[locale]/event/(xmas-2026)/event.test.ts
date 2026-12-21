import { describe, expect, test } from 'vitest';

import { getDrawnPets, getDrawPhase, XMAS_PETS } from './event';

const before = new Date('2026-12-31T23:59:59+09:00');
const after = new Date('2027-01-01T00:00:00+09:00');

describe('getDrawPhase', () => {
  test('마감 전 비로그인은 guest', () =>
    expect(getDrawPhase({ signedIn: false, usedCodes: [], now: before })).toBe('guest'));
  test('마감 후엔 로그인 여부와 무관하게 ended', () => {
    expect(getDrawPhase({ signedIn: false, usedCodes: [], now: after })).toBe('ended');
    expect(getDrawPhase({ signedIn: true, usedCodes: [], now: after })).toBe('ended');
  });
  test('본 뽑기 전이면 ready', () =>
    expect(getDrawPhase({ signedIn: true, usedCodes: ['NEW_USER_BONUS_PET'], now: before })).toBe('ready'));
  test('본 뽑기만 했으면 bonus', () =>
    expect(getDrawPhase({ signedIn: true, usedCodes: ['XMAS_2026'], now: before })).toBe('bonus'));
  test('둘 다 했으면 done', () =>
    expect(getDrawPhase({ signedIn: true, usedCodes: ['XMAS_2026', 'XMAS_2026_STAR_BONUS'], now: before })).toBe(
      'done',
    ));
});

test('확률 합은 100', () => expect(XMAS_PETS.reduce((s, p) => s + p.rate, 0)).toBe(100));

test('getDrawnPets 는 이벤트 코드의 pet 만', () =>
  expect(
    getDrawnPets([
      { code: 'NEW_USER_BONUS_PET', pet: 'GOOSE' },
      { code: 'XMAS_2026', pet: 'POLAR_BEAR' },
      { code: 'XMAS_2026_STAR_BONUS', pet: null },
    ]),
  ).toEqual(['POLAR_BEAR']));
