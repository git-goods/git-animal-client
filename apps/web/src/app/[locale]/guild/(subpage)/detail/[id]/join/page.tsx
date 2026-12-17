'use client';

import { inboxQueries } from '@gitanimals/react-query';
import { dialogTitleStyle } from '@gitanimals/ui-tailwind';
import { useQueryClient } from '@tanstack/react-query';

import { GuildJoinPetSelectDialog } from '@/app/[locale]/guild/_components/GuildPetSelectDialog';
import { joinGuildAction } from '@/app/[locale]/guild/actions';
import { useRouter } from '@/i18n/routing';

export default function GuildJoinPage({ params }: { params: { id: string } }) {
  const queryClient = useQueryClient();
  const router = useRouter();

  const submitJoinGuild = async (selectPersona: string) => {
    try {
      await joinGuildAction({
        guildId: params.id,
        personaId: selectPersona,
      });

      router.replace(`/guild`);

      queryClient.invalidateQueries({ queryKey: inboxQueries.allKey() });
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      <div>
        <h2 className={dialogTitleStyle}>Choose your pet</h2>
        <p className="glyph20-regular text-white-alpha-50 mt-3 text-center">
          If you choose a pet, it will be shown in the guild image.
        </p>
      </div>
      <GuildJoinPetSelectDialog onSubmit={submitJoinGuild} />;
    </>
  );
}
