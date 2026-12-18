'use client';

import { useSearchParams } from 'next/navigation';

import { getGitanimalsLineString } from '@/components/Gitanimals';
import { useClientUser } from '@/hooks/clientAuth';

import { CustomizeLayout } from './CustomizeLayout';
import type { LineParams } from './lineParams';
import { nextLineQuery, readLineParams } from './lineParams';
import { LinePersonaSelect } from './LinePersonaSelect';
import { LinePreview, LineSizeInput } from './LinePreview';
import { useGithubPublish } from './useGithubPublish';
import { useMypageTour } from './useMypageTour';

export function LineType() {
  const { name } = useClientUser();
  const publish = useGithubPublish();
  const searchParams = useSearchParams();
  useMypageTour('line');

  // 고른 펫과 크기는 URL 에만 둔다. 새로고침하거나 Farm 에 다녀와도 남는다
  const params = readLineParams(searchParams);

  // 클라이언트만 쓰는 값이라 서버를 거치지 않고 주소만 바꾼다(useSearchParams 는 따라 바뀐다)
  const update = (partial: Partial<LineParams>) =>
    window.history.replaceState(null, '', `?${nextLineQuery(window.location.search, partial)}`);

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
          width={params.width}
          height={params.height}
          onChange={(width, height) => update({ width, height })}
        />
      }
      pets={<LinePersonaSelect selectPersona={params.petId} onChangePersona={(petId) => update({ petId })} />}
    />
  );
}
