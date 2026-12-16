import { checkIsMyGuild, getGuildById, getUser } from '@gitanimals/api';
import { Button } from '@gitanimals/ui-tailwind';

import RouteModal from '@/components/RouteModal';
import { Link } from '@/i18n/routing';

import { GuildDetail } from '../../../(subpage)/detail/GuildDetail';

export default async function GuildDetailModal({ params }: { params: { id: string } }) {
  const [details, user] = await Promise.all([getGuildById({ guildId: params.id }), getUser()]);
  const isMyGuild = checkIsMyGuild(details, user.id);

  return (
    <RouteModal>
      <div className="flex flex-col justify-center gap-[32px] h-fit">
        <GuildDetail guildId={params.id} details={details} />
        {!isMyGuild && (
          <Link href={`/guild/detail/${params.id}/join`} style={{ margin: 'auto' }}>
            <Button className="w-[100px]">Join</Button>
          </Link>
        )}
      </div>
    </RouteModal>
  );
}
