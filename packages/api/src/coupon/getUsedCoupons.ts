import z from 'zod';
import { safeGet } from '../_instance/safe';

const CouponSchema = z.object({
  code: z.string(),
  id: z.string(),
  usedAt: z.string(),
  userId: z.string(),
  // 이벤트 쿠폰에서 뽑은 펫. 서버 배포 전 응답엔 없으므로 nullish.
  pet: z.string().nullish(),
});

const GetUsedCouponsSchema = z.object({
  coupons: z.array(CouponSchema),
});

export const getUsedCoupons = () => {
  return safeGet(GetUsedCouponsSchema)(`/coupons/users`);
};
