import { checkIsLeader, getGuildBackgrounds, getGuildById, getGuildIcons, getUser } from '@gitanimals/api';

import { PageModalTitle } from '@/components/PageModal';
import { redirect } from '@/i18n/routing';

import { GuildSetting } from './GuildSetting';

export default async function GuildSettingPage({ params }: { params: { id: string } }) {
  const [data, user, icons, backgrounds] = await Promise.all([
    getGuildById({ guildId: params.id }),
    getUser(),
    getGuildIcons(),
    getGuildBackgrounds(),
  ]);

  if (!checkIsLeader(data, user.id)) {
    redirect(`/guild/${params.id}`);
  }

  return (
    <>
      <PageModalTitle>Guild Setting</PageModalTitle>
      <GuildSetting icons={icons} backgrounds={backgrounds} guildId={params.id} initialData={data} />
    </>
  );
}
