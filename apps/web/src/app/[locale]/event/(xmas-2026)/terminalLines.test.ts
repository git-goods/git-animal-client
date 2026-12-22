import { describe, expect, test } from 'vitest';

import { drawCode, phaseLines, resultLabel, terminalState } from './terminalLines';

const texts = (...args: Parameters<typeof phaseLines>) => phaseLines(...args).map((l) => l.text);

test('guest 는 login required 줄을 낸다', () => expect(texts('guest')).toContain('error: login required'));
test('ended 는 종료 줄', () => expect(texts('ended')).toContain('error: event XMAS_2026 has ended.'));
test('done 은 이미 뽑은 펫을 보여 준다', () =>
  expect(texts('done', ['GINGERBREAD_ICING'])).toContain('error: already drawn (GINGERBREAD_ICING)'));
test('drawCode', () => {
  expect(drawCode('ready')).toBe('XMAS_2026');
  expect(drawCode('bonus')).toBe('XMAS_2026_STAR_BONUS');
  expect(drawCode('done')).toBeNull();
});
test('결과 등급 문구', () => {
  expect(resultLabel('POLAR_BEAR')).toBe('legendary ★ · 1%');
  expect(resultLabel('GINGERBREAD_DOT')).toBe('uncommon · 15%');
});

describe('terminalState', () => {
  const base = {
    phase: 'ready' as const,
    sessionLoading: false,
    couponsLoading: false,
    couponsError: false,
    starLoading: false,
  };
  test('쿠폰 조회 실패면 ready 대신 error', () => expect(terminalState({ ...base, couponsError: true })).toBe('error'));
  test('bonus 인데 별 확인 중이면 loading', () =>
    expect(terminalState({ ...base, phase: 'bonus', starLoading: true })).toBe('loading'));
  test('ready 는 별 확인을 기다리지 않는다', () => expect(terminalState({ ...base, starLoading: true })).toBe('ready'));
  test('세션 확인 중이면 loading', () => expect(terminalState({ ...base, sessionLoading: true })).toBe('loading'));
});
