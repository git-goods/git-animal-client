import type { GetQuizTodayResponse } from '@gitanimals/api';

// 웹에서 가져온 문구는 i18next 보간 대신 [point] 자리표시를 쓴다
export const fillPoint = (text: string, point: number) => text.replace('[point]', String(point));

export const quizLocale = (language: string) => (language === 'ko' ? 'ko_KR' : 'en_US');

const FALLBACK_MS = 10_000;
const MAX_MS = 20_000;

// timeoutAt 은 UTC. 기기 시계가 어긋나 남은 시간이 말이 안 되면 서버 제한(10초)으로 센다
export function quizTimer(timeoutAt: string, startedAt = Date.now()) {
  const left = Date.parse(`${timeoutAt.replace(' ', 'T')}Z`) - startedAt;
  return { startedAt, deadline: startedAt + (left > 0 && left <= MAX_MS ? left : FALLBACK_MS) };
}

// SUCCESS 는 정답 뒤 아직 포인트를 받지 않은 판, NOT_STARTED 는 첫 문제를 열지 못한 판이라 이어서 풀 수 있다
// SOLVING 은 문제를 다시 열 수 없어(서버가 거절) 실패로 본다
export function solveCardState(today?: GetQuizTodayResponse): 'not-started' | 'fail' | 'done' {
  if (!today?.isSolved || today.result === 'SUCCESS' || today.result === 'NOT_STARTED') return 'not-started';
  return today.result === 'DONE' ? 'done' : 'fail';
}
