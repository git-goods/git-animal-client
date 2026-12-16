'use client';

import { useState } from 'react';
import { type Guild, updateGuild } from '@gitanimals/api';
import { guildQueries } from '@gitanimals/react-query';
import { Button } from '@gitanimals/ui-tailwind';
import { useQueryClient } from '@tanstack/react-query';

import { useRouter } from '@/i18n/routing';

import { GuildInfoFormClient } from './GuidlInfoFormClient';

export function GuildSetting({
  icons,
  backgrounds,
  guildId,
  initialData,
}: {
  icons: string[];
  backgrounds: string[];
  guildId: string;
  initialData?: Guild;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [state, setState] = useState<{
    title: string;
    body: string;
    farmType: string;
    guildIcon: string;
    autoJoin: boolean;
  }>({
    title: initialData?.title || '',
    body: initialData?.body || '',
    farmType: initialData?.farmType || '',
    guildIcon: initialData?.guildIcon || '',
    autoJoin: initialData?.autoJoin || false,
  });
  const [error, setError] = useState('');
  const [formError, setFormError] = useState<Record<string, string>>({});

  const onFieldChange = (key: string, value: string | boolean) => {
    setState({ ...state, [key]: value });
  };

  const onSubmit = async () => {
    try {
      await updateGuild(guildId, state);
      // 다시 열 때 옛 캐시로 폼이 채워지지 않게
      await queryClient.invalidateQueries({ queryKey: guildQueries.getGuildById(guildId) });

      router.push(`/guild/${guildId}`);
    } catch (error) {
      setError('Failed to update guild');
      console.error(error);
    }
  };

  return (
    <div>
      <GuildInfoFormClient
        icons={icons}
        backgrounds={backgrounds}
        onFieldChange={onFieldChange}
        fields={state}
        setFormError={setFormError}
        formError={formError}
      />
      {error && <p aria-live="polite">{error}</p>}
      <Button
        className="block mt-10 mx-auto"
        onClick={onSubmit}
        disabled={Object.values(formError).filter(Boolean).length > 0}
      >
        Save
      </Button>
    </div>
  );
}
