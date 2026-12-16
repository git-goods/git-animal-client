'use client';

import Image from 'next/image';
import { type Guild } from '@gitanimals/api';
import { guildQueries } from '@gitanimals/react-query';
import { useQueryClient } from '@tanstack/react-query';
import { UsersRoundIcon } from 'lucide-react';

import { ROUTE } from '@/constants/route';
import { Link } from '@/i18n/routing';

interface GuildCardProps {
  guild: Guild;
}

export function GuildCard({ guild }: GuildCardProps) {
  const queryClient = useQueryClient();

  return (
    <>
      <Link
        href={ROUTE.GUILD.DETAIL(guild.id)}
        className={cardStyle}
        // 검색 응답이 상세와 같은 모양이라 캐시에 넣어 두면 상세 모달이 바로 뜬다
        onClick={() => queryClient.setQueryData<Guild>(guildQueries.getGuildById(guild.id), guild)}
      >
        <div className="card-top">
          <Image src={guild.guildIcon} alt={guild.title} width={40} height={40} className="card-guild-icon" />
          <div className="flex gap-[6px] items-center">
            <UsersRoundIcon size={16} color="#FFFFFF80" />
            <span>{guild.members.length + 1}/ 15</span>
          </div>
        </div>
        <h4 className="card-title">{guild.title}</h4>
        <p className="card-body">{guild.body}</p>

        <ul className="card-sub-info">
          <li>
            <span>Leader</span>
            <span>{guild.leader.name}</span>
          </li>
          <li>
            <span>Contributions</span>
            <span>{guild.totalContributions}</span>
          </li>
        </ul>
      </Link>
    </>
  );
}

const cardStyle = [
  'w-full h-full p-[24px] flex flex-col rounded-[12px] bg-white-alpha-10 [backdrop-filter:blur(7px)] text-white mobile:w-[calc(100vw_-_40px)]',
  '[&_.card-top]:w-full [&_.card-top]:flex [&_.card-top]:justify-between [&_.card-top]:text-white-alpha-75 [&_.card-top]:glyph16-regular [&_.card-top]:items-start',
  '[&_.card-guild-icon]:w-[40px] [&_.card-guild-icon]:h-[40px] [&_.card-guild-icon]:rounded-[8px]',
  '[&_.card-title]:glyph24-bold [&_.card-title]:mt-3 [&_.card-title]:mb-1 [&_.card-title]:overflow-hidden [&_.card-title]:text-ellipsis [&_.card-title]:whitespace-nowrap',
  '[&_.card-body]:glyph12-regular [&_.card-body]:text-white-alpha-75 [&_.card-body]:overflow-hidden [&_.card-body]:text-ellipsis [&_.card-body]:whitespace-nowrap',
  '[&_.card-sub-info]:flex [&_.card-sub-info]:flex-col [&_.card-sub-info]:mt-4 [&_.card-sub-info]:glyph14-regular [&_.card-sub-info]:text-left [&_.card-sub-info]:items-start',
  '[&_.card-sub-info_span:first-child]:text-white-alpha-50 [&_.card-sub-info_span:first-child]:mr-2',
  '[&_.card-sub-info_span:last-child]:text-white',
].join(' ');
