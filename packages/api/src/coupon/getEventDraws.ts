import z from 'zod';
import { safeGet } from '../_instance/safe';

// 이벤트 쿠폰 뽑기 공개 기록. 로그인 없이 읽는다.
const RecentSchema = z.object({
  draws: z.array(z.object({ username: z.string(), pet: z.string(), usedAt: z.number() })),
});
const StatsSchema = z.object({ total: z.number(), pets: z.record(z.string(), z.number()) });

export const getEventRecentDraws = (code: string) => safeGet(RecentSchema)(`/coupons/events/${code}/recent`);
export const getEventDrawStats = (code: string) => safeGet(StatsSchema)(`/coupons/events/${code}/stats`);
