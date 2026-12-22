import { describe, expect, test } from 'vitest';

import { drawCode, phaseLines, pointsOffer, resultLabel, runCommand, terminalState } from './terminalLines';

const texts = (...args: Parameters<typeof phaseLines>) => phaseLines(...args).map((l) => l.text);

test('guest 는 login required 줄을 낸다', () => expect(texts('guest')).toContain('error: login required'));
test('ended 는 종료 줄', () => expect(texts('ended')).toContain('error: event XMAS_2026 has ended.'));
test('done 은 오류가 아니라 받은 펫 목록이다(한 줄에 하나)', () => {
  const lines = phaseLines('done', ['GINGERBREAD_ICING', 'POLAR_BEAR']);
  expect(lines.map((l) => l.text)).toEqual([
    '✔ all draws used. you got 2 christmas pets',
    '  · GINGERBREAD_ICING',
    '  · POLAR_BEAR ★',
    'your pets are waiting at gitanimals.org/mypage',
  ]);
  expect(lines.some((l) => l.tone === 'red')).toBe(false);
});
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

describe('pointsOffer', () => {
  test('2,000P 이상이면 포인트 뽑기를 권한다', () =>
    expect(pointsOffer(5000)).toEqual({ canDraw: true, text: '$ ./draw.sh --points   # 2,000P · you have 5,000P' }));
  test('딱 2,000P 도 뽑을 수 있다', () => expect(pointsOffer(2000)?.canDraw).toBe(true));
  test('모자라면 부족하다고만 알린다', () =>
    expect(pointsOffer(1500)).toEqual({ canDraw: false, text: 'need 2,000P to draw again · you have 1,500P' }));
  test('포인트를 아직 모르면 아무것도 안 보인다', () => expect(pointsOffer(undefined)).toBeNull());
});

describe('runCommand', () => {
  const ctx = { username: 'octocat' };
  const out = (cmd: string) => {
    const r = runCommand(cmd, ctx);
    return 'lines' in r ? r.lines.map((l) => l.text) : r;
  };
  test('뽑기 명령은 화면이 뽑기를 돌리게 넘긴다', () => {
    expect(runCommand('./draw.sh', ctx)).toEqual({ action: 'draw' });
    expect(runCommand('  draw  ', ctx)).toEqual({ action: 'draw' });
    expect(runCommand('./draw.sh --points', ctx)).toEqual({ action: 'points' });
    expect(runCommand('clear', ctx)).toEqual({ action: 'clear' });
  });
  test('help 는 쓸 수 있는 명령을 보여 준다', () =>
    expect(out('help')).toContain('  ./draw.sh     draw a christmas pet'));
  test('ls, whoami', () => {
    expect(out('ls')).toEqual(['README.md  draw.sh  pets/  tree.ascii']);
    expect(out('whoami')).toEqual(['octocat']);
    expect(runCommand('whoami', { username: null })).toEqual({ lines: [{ text: 'guest', tone: 'plain' }] });
  });
  test('빈 입력은 프롬프트만', () => expect(out('   ')).toEqual([]));
  test('모르는 명령은 zsh 처럼', () => expect(out('rm -rf /')).toEqual(['zsh: command not found: rm']));
});
