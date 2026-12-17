'use client';

import React, { useReducer } from 'react';
import { useTranslations } from 'next-intl';

import { getGitanimalsFarmString, GitanimalsFarm } from '@/components/Gitanimals';
import { useClientUser } from '@/hooks/clientAuth';

import { CustomizeLayout } from './CustomizeLayout';
import { FarmBackgroundSelect } from './FarmBackgroundSelect';
import { FarmPersonaSelect } from './FarmPersonaSelect';
import { useGithubPublish } from './useGithubPublish';
import { useMypageTour } from './useMypageTour';

export function FarmType() {
  const t = useTranslations('Mypage');

  const { name } = useClientUser();
  const publish = useGithubPublish();
  useMypageTour('farm');

  const [imageKey, refreshImage] = useReducer((x: number) => x + 1, 0);

  const onPublish = () => publish({ code: getGitanimalsFarmString({ username: name }), username: name, type: 'farm' });

  return (
    <CustomizeLayout
      mode="farm"
      onPublish={onPublish}
      preview={<GitanimalsFarm imageKey={String(imageKey)} className={farmStyle} />}
      options={
        <div className="empty:hidden" data-tour="background">
          <FarmBackgroundSelect onImageRefresh={refreshImage} />
        </div>
      }
      pets={<FarmPersonaSelect onImageRefresh={refreshImage} />}
    />
  );
}

const farmStyle =
  'block w-full h-[316px] object-cover rounded-[16px] mobile:h-auto mobile:aspect-[2/1] mobile:rounded-[12px]';
