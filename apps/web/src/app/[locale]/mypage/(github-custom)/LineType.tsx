'use client';

import { useSearchParams } from 'next/navigation';

import { getGitanimalsLineString } from '@/components/Gitanimals';
import { useClientUser } from '@/hooks/clientAuth';
import { useRouter } from '@/i18n/routing';

import { CustomizeLayout } from './CustomizeLayout';
import type { LineParams } from './lineParams';
import { parseLineParams, toLineQuery } from './lineParams';
import { LinePersonaSelect } from './LinePersonaSelect';
import { LinePreview, LineSizeInput } from './LinePreview';
import { useGithubPublish } from './useGithubPublish';
import { useMypageTour } from './useMypageTour';

export function LineType() {
  const { name } = useClientUser();
  const publish = useGithubPublish();
  const router = useRouter();
  const searchParams = useSearchParams();
  useMypageTour('line');

  // 고른 펫과 크기는 URL 에만 둔다. 새로고침하거나 Farm 에 다녀와도 남는다
  const params = parseLineParams({
    pet: searchParams.get('pet') ?? undefined,
    w: searchParams.get('w') ?? undefined,
    h: searchParams.get('h') ?? undefined,
  });

  const update = (partial: Partial<LineParams>) =>
    router.replace(`/mypage?${toLineQuery({ ...params, ...partial })}`, { scroll: false });

  const onPublish = () =>
    publish({
      code: getGitanimalsLineString({
        username: name,
        petId: params.petId ?? undefined,
        sizes: [params.width, params.height],
      }),
      username: name,
      type: 'line',
    });

  return (
    <CustomizeLayout
      mode="line"
      onPublish={onPublish}
      preview={<LinePreview petId={params.petId} width={params.width} height={params.height} />}
      options={
        <LineSizeInput
          key={`${params.width}x${params.height}`}
          width={params.width}
          height={params.height}
          onChange={(width, height) => update({ width, height })}
        />
      }
      pets={<LinePersonaSelect selectPersona={params.petId} onChangePersona={(petId) => update({ petId })} />}
    />
  );
}
