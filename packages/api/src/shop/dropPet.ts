import z from 'zod';
import { safePost } from '../_instance/safe';

const DropPetResponseSchema = z.object({
  id: z.union([z.number(), z.string()]),
  personaId: z.union([z.number(), z.string()]),
  droppedUserId: z.union([z.number(), z.string()]),
  givenPoint: z.number(),
});

const DropPetRequestSchema = z.object({
  personaId: z.string(),
});

export type DropPetResponse = z.infer<typeof DropPetResponseSchema>;
export type DropPetRequest = z.infer<typeof DropPetRequestSchema>;

export const dropPet = async ({ personaId }: DropPetRequest): Promise<DropPetResponse> => {
  return safePost(DropPetResponseSchema)(`/shops/drop/${personaId}`);
};

// 판매 1건이 서버에서 여러 서비스를 거치므로 한꺼번에 보내지 않고 나눠 보낸다.
const DROP_CONCURRENCY = 5;

export const dropPets = async ({ personaIds }: { personaIds: string[] }) => {
  const success: DropPetResponse[] = [];
  const errors: unknown[] = [];

  for (let i = 0; i < personaIds.length; i += DROP_CONCURRENCY) {
    const chunk = personaIds.slice(i, i + DROP_CONCURRENCY);
    const results = await Promise.allSettled(chunk.map((id) => dropPet({ personaId: id })));
    results.forEach((result) => {
      if (result.status === 'fulfilled') success.push(result.value);
      else errors.push(result.reason);
    });
  }

  return { success, errors };
};
