'use client';

import { changeMainPet } from '@gitanimals/api';

import { GuildModalPageTitle } from '@/app/[locale]/guild/_components/GuildModalPageLayout';
import { GuildJoinPetSelectDialog } from '@/app/[locale]/guild/_components/GuildPetSelectDialog';
import { useInvalidateGuild } from '@/app/[locale]/guild/_components/useInvalidateGuild';
import { useRouter } from '@/i18n/routing';

export default function GuildSettingPetPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const guildId = params.id;
  const invalidateGuild = useInvalidateGuild(guildId);

  const onSubmit = async (selectPersona: string) => {
    await changeMainPet({
      guildId,
      personaId: selectPersona,
    });

    await invalidateGuild();
    router.push(`/guild/${guildId}`);
  };

  return (
    <div className="flex flex-col items-center gap-[60px]">
      <GuildModalPageTitle>Edit profile pet</GuildModalPageTitle>
      <GuildJoinPetSelectDialog onSubmit={onSubmit} />
    </div>
  );
}
