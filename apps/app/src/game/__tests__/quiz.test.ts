import { quizTimer, solveCardState } from '../quiz';

const now = Date.UTC(2026, 10, 30, 12, 0, 0);

test('남은 시간은 UTC timeoutAt 기준이고, 시계가 어긋나면 10초로 센다', () => {
  expect(quizTimer('2026-11-30 12:00:09', now).deadline - now).toBe(9000);
  expect(quizTimer('2026-11-30 11:59:00', now).deadline - now).toBe(10000);
  expect(quizTimer('2026-11-30 12:00:15', now).deadline - now).toBe(10000);
  expect(quizTimer('2026-11-30 21:00:09', now).deadline - now).toBe(10000);
});

test('받지 않은 정답과 열지 못한 판은 다시 들어갈 수 있다', () => {
  const today = (result: 'SUCCESS' | 'FAIL' | 'DONE' | 'NOT_STARTED' | 'SOLVING') => solveCardState({ isSolved: true, contextId: '1', prize: 0, result });
  expect(solveCardState(undefined)).toBe('not-started');
  expect(solveCardState({ isSolved: false, contextId: null, prize: null, result: null })).toBe('not-started');
  expect([today('SUCCESS'), today('NOT_STARTED'), today('DONE'), today('FAIL'), today('SOLVING')]).toEqual(['not-started', 'not-started', 'done', 'fail', 'fail']);
});
