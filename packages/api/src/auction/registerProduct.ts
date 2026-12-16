import z from 'zod';
import { safePost } from '../_instance/safe';

const RegisterProductResponseSchema = z.object({
  id: z.string(),
});

export type RegisterProductRequest = {
  personaId: string;
  price: number;
};

export type RegisterProductResponse = z.infer<typeof RegisterProductResponseSchema>;

export const registerProduct = (request: RegisterProductRequest): Promise<RegisterProductResponse> =>
  safePost(RegisterProductResponseSchema)('/auctions/products', request);
