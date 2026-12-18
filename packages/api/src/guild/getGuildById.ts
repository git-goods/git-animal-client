import z from 'zod';
import { GuildSchema } from './schema';
import { renderGet } from '../_instance';

const GetGuildByIdRequestSchema = z.object({
  guildId: z.string(),
});

const GetGuildByIdResponseSchema = GuildSchema;

export type GetGuildByIdRequest = z.infer<typeof GetGuildByIdRequestSchema>;
export type GetGuildByIdResponse = z.infer<typeof GetGuildByIdResponseSchema>;

export const getGuildById = async (request: GetGuildByIdRequest): Promise<GetGuildByIdResponse> => {
  return renderGet(`/guilds/${request.guildId}`);
  // return safeRenderGet(GetGuildByIdResponseSchema)(`/guilds/${request.guildId}`);
};

export const checkIsLeader = (guild: GetGuildByIdResponse, userId: string): boolean => {
  return guild.leader.userId === userId;
};

export const checkIsMyGuild = (guild: GetGuildByIdResponse, userId: string): boolean => {
  return checkIsLeader(guild, userId) || guild.members.some((member) => member.userId === userId);
};
