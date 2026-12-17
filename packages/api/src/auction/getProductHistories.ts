import z from 'zod';
import { HistoryProductSchema, OrderTypeSchema, SortDirectionSchema } from './schema';
import { PaginationSchema } from '../schema';
import { safeGet } from '../_instance/safe';
import { convertCamelObjToKebab } from '../utils';

const GetProductHistoriesRequestSchema = z.object({
  pageNumber: z.number().optional(),
  personaType: z.string().optional(),
  count: z.number().optional(),
  orderType: z.union([OrderTypeSchema, z.literal('SOLD_AT')]).optional(),
  sortDirection: SortDirectionSchema.optional(),
});

const GetProductHistoriesResponseSchema = z.object({
  products: z.array(HistoryProductSchema),
  pagination: PaginationSchema,
});

export type GetProductHistoriesRequest = z.infer<typeof GetProductHistoriesRequestSchema>;
export type GetProductHistoriesResponse = z.infer<typeof GetProductHistoriesResponseSchema>;

export const getHistory = async (request?: GetProductHistoriesRequest): Promise<GetProductHistoriesResponse> => {
  // 히스토리는 등록일이 아니라 판매일 기준으로 정렬한다
  const orderType = request?.orderType === 'CREATED_AT' ? 'SOLD_AT' : request?.orderType;

  return await safeGet(GetProductHistoriesResponseSchema)(`/auctions/products/histories`, {
    params: request ? convertCamelObjToKebab({ ...request, orderType }) : undefined,
  });
};
