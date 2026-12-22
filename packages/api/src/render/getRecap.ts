import z from 'zod';
import { safeRenderGet } from '../_instance/safe';
import { PersonaGradeSchema } from './schema';

const RecapDaySchema = z.object({ date: z.string(), count: z.number() });

const RecapPetSchema = z.object({
  id: z.string(),
  type: z.string(),
  level: z.string(),
  grade: PersonaGradeSchema,
  dropRate: z.string(),
  joinedAt: z.string(),
});

const GetRecapResponseSchema = z.object({
  username: z.string(),
  year: z.number(),
  contribution: z.object({
    total: z.number(),
    lastYearTotal: z.number(),
    months: z.array(z.number()).length(12),
    busiestDay: RecapDaySchema.nullable(),
    longestStreak: z.object({ from: z.string(), to: z.string(), days: z.number() }).nullable(),
    activeDayRate: z.number(),
    weekdayRate: z.number(),
    topDayOfWeek: z.object({ dayOfWeek: z.string(), rate: z.number() }).nullable(),
    days: z.array(RecapDaySchema),
  }),
  pets: z.object({
    newPets: z.array(RecapPetSchema),
    rarest: RecapPetSchema.nullable(),
    top: z.array(RecapPetSchema).max(3),
  }),
});

export type GetRecapResponse = z.infer<typeof GetRecapResponseSchema>;

export const getRecap = (username: string, year: number): Promise<GetRecapResponse> =>
  safeRenderGet(GetRecapResponseSchema)(`/users/${encodeURIComponent(username)}/recaps/${year}`);
