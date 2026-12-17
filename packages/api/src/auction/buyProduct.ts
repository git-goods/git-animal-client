import z from 'zod';
import { HistoryProductSchema } from './schema';
import { safePost } from '../_instance/safe';

export type BuyProductRequest = {
  productId: string;
};

export type BuyProductResponse = z.infer<typeof HistoryProductSchema>;

export const buyProduct = (request: BuyProductRequest): Promise<BuyProductResponse> =>
  safePost(HistoryProductSchema)(`/auctions/products/${request.productId}`);
