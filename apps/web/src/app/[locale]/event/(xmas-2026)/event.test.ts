import { describe, expect, test } from 'vitest';

import { getDrawnPets, getDrawPhase, shareText, withUtm, XMAS_PETS } from './event';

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

describe('withUtm', () => {
  test('캠페인과 출처·매체를 붙인다', () =>
    expect(withUtm('https://www.gitanimals.org/event/XMAS_2026', { source: 'x', medium: 'social' })).toBe(
      'https://www.gitanimals.org/event/XMAS_2026?utm_source=x&utm_medium=social&utm_campaign=xmas_2026',
    ));
  test('content 가 있으면 뽑은 펫을 붙인다', () =>
    expect(
      withUtm('https://www.gitanimals.org/', { source: 'share', medium: 'copy_link', content: 'POLAR_BEAR' }),
    ).toBe(
      'https://www.gitanimals.org/?utm_source=share&utm_medium=copy_link&utm_campaign=xmas_2026&utm_content=POLAR_BEAR',
    ));
});

describe('shareText', () => {
  test('한국어 사이트면 한국어로, 펫 이름과 확률을 터미널 모양으로', () =>
    expect(shareText('POLAR_BEAR', 'ko-KR')).toBe(
      '$ ./draw.sh\n> POLAR_BEAR ★ 1%\n\nGitHub README에 사는 크리스마스 펫, 12/31까지 무료 1회',
    ));
  test('그 밖의 언어는 영어로, 일반 펫엔 별이 없다', () =>
    expect(shareText('GINGERBREAD', 'en-US')).toBe(
      '$ ./draw.sh\n> GINGERBREAD 50%\n\nChristmas pets that live in your GitHub README. Free draw until 12/31',
    ));
});
