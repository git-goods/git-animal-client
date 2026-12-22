'use client';

import { useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import { postGotcha } from '@gitanimals/api';
import { couponQueries, renderQueries, userQueries, useUsingCoupon } from '@gitanimals/react-query';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { sendMessageToErrorChannel } from '@/apis/slack/sendMessage';
import { login } from '@/components/AuthButton';
import { GIT_ANIMALS_MAIN_URL } from '@/constants/outlink';
import { trackEvent } from '@/lib/analytics';

import type { DrawPhase } from './event';
import { getDrawnPets, getDrawPhase, XMAS_2026 } from './event';
import { drawCode, pointsOffer, terminalState } from './terminalLines';

export type DrawOutcome = { pet: string } | null;

export function useDrawFlow() {
  const queryClient = useQueryClient();
  const { data: session, status } = useSession();
  const username = session?.user?.name ?? null;

  const coupons = useQuery({ ...couponQueries.usedCouponsOptions(), enabled: Boolean(session) });
  // 별을 누르고 돌아오면 탭 포커스 때 다시 확인한다
  const star = useQuery({
    ...renderQueries.isPressStar({ login: username ?? '' }),
    enabled: Boolean(username),
    refetchOnWindowFocus: true,
  });
  const { mutateAsync } = useUsingCoupon();
  // 무료 뽑기를 다 쓴 뒤 포인트 뽑기에만 쓴다
  const user = useQuery({ ...userQueries.userOptions(), enabled: Boolean(session) });

  const pendingRef = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const usedCodes = coupons.data?.coupons.map((c) => c.code) ?? [];
  const phaseAt = (now: Date, codes = usedCodes): DrawPhase =>
    getDrawPhase({ signedIn: Boolean(session), usedCodes: codes, now });
  const phase = phaseAt(new Date());
  const drawnPets = getDrawnPets(coupons.data?.coupons ?? []);
  // 별 확인 API 가 실패하면 막지 않고 뽑기를 시도하게 둔다(서버가 판단)
  const starred = star.data?.isPressStar ?? star.isError;
  const view = terminalState({
    phase,
    sessionLoading: status === 'loading',
    couponsLoading: Boolean(session) && coupons.isLoading,
    couponsError: coupons.isError,
    starLoading: star.isLoading,
  });

  // 결과 펫을 돌려주거나, 뽑지 않았으면(로그인 이동·별 누르러 감·실패) null
  const draw = async (): Promise<DrawOutcome> => {
    if (pendingRef.current) return null;
    // 페이지를 열어 둔 사이 마감됐을 수 있어 누르는 순간 다시 계산한다
    const current = phaseAt(new Date());
    if (current === 'guest') {
      trackEvent(XMAS_2026.code, { type: 'not-signed-in' });
      login(`/event/${XMAS_2026.code}`);
      return null;
    }
    if (current === 'bonus' && !starred) {
      trackEvent(XMAS_2026.code, { type: 'go-star' });
      window.open(GIT_ANIMALS_MAIN_URL, '_blank', 'noopener');
      return null;
    }
    const code = drawCode(current);
    if (!code) return null;

    pendingRef.current = true;
    setPending(true);
    setError(null);
    try {
      const res = await mutateAsync({ code });
      trackEvent(XMAS_2026.code, { type: 'success', pet: res.result, coupon: code });
      await queryClient.invalidateQueries({ queryKey: couponQueries.usedCouponsKey() });
      return { pet: res.result };
    } catch (e) {
      // 다른 탭·기기에서 이미 뽑았으면 오류 대신 최신 상태를 보여 준다
      const fresh = await coupons.refetch();
      if (fresh.data?.coupons.some((c) => c.code === code)) return null;
      const err = e as Error;
      setError('error: draw failed — try again');
      sendMessageToErrorChannel(`이벤트 실패, 이벤트 코드: ${code}, 사용자: ${username}\n${err.message} ${err.name}`);
      trackEvent(XMAS_2026.code, { type: 'error', coupon: code });
      return null;
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  };

  const offer = view === 'done' && user.data ? pointsOffer(Number(user.data.points)) : null;

  // 포인트 2,000P 로 한 번 더. 서버가 마감·잔액을 다시 확인한다
  const drawPoints = async (): Promise<DrawOutcome> => {
    if (pendingRef.current || phaseAt(new Date()) !== 'done') return null;
    pendingRef.current = true;
    setPending(true);
    setError(null);
    try {
      const res = await postGotcha({ count: 1, gotchaType: XMAS_2026.code });
      const pet = res.gotchaResults[0].name;
      trackEvent(XMAS_2026.code, { type: 'points-success', pet });
      return { pet };
    } catch (e) {
      const err = e as Error;
      setError('error: point draw failed — your points were not used. try again');
      sendMessageToErrorChannel(`이벤트 포인트 뽑기 실패, 사용자: ${username}\n${err.message} ${err.name}`);
      trackEvent(XMAS_2026.code, { type: 'points-error' });
      return null;
    } finally {
      void queryClient.invalidateQueries({ queryKey: userQueries.allKey() });
      pendingRef.current = false;
      setPending(false);
    }
  };

  return { phase, view, drawnPets, starred, pending, error, username, draw, offer, drawPoints };
}
