import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { Persona } from '@gitanimals/api';
import { userQueries } from '@gitanimals/react-query';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { useChangePersonaVisible } from '@/apis/persona/useChangePersonaVisible';
import { trackEvent } from '@/lib/analytics';

import { SelectPersonaList } from '../PersonaList';

import { PetPanelHeader } from './PetPanelHeader';

/** 서버가 넘으면 400 을 주는 농장 펫 수. `maximum-pet-count-error` 문구와 같은 값 */
export const FARM_PET_LIMIT = 30;

export function FarmPersonaSelect({ onImageRefresh }: { onImageRefresh: () => void }) {
  const queryClient = useQueryClient();
  const t = useTranslations('Mypage');
  const tError = useTranslations('Error');

  const [loadingPersona, setLoadingPersona] = useState<string[]>([]);

  const { mutate } = useChangePersonaVisible({
    throwOnError: false,
    onError: (error) => {
      if (error.response?.status === 400) {
        toast.error(t('maximum-pet-count-error'));
      } else {
        toast.error(tError('global-error-message'));
      }
    },
    onSettled: async (_, __, variables) => {
      await queryClient.invalidateQueries({ queryKey: userQueries.allPersonasKey() });
      setLoadingPersona((prev) => prev.filter((id) => id !== variables.personaId));
      onImageRefresh();
    },
  });

  const onSelectPersona = (persona: Persona) => {
    setLoadingPersona((prev) => [...prev, persona.id]);
    trackEvent('mypage_change_pet', { type: 'farm', visible: !persona.visible });
    mutate({ personaId: persona.id, visible: !persona.visible });
  };

  return (
    <SelectPersonaList loadingPersona={loadingPersona} onSelectPersona={onSelectPersona}>
      <SelectPersonaList.Count>
        {({ selected }) => (
          <PetPanelHeader count={t('farm-pet-count', { count: selected, max: FARM_PET_LIMIT })} />
        )}
      </SelectPersonaList.Count>
      <SelectPersonaList.Toolbar showSearch showVisibilityFilter />
      <SelectPersonaList.CardGrid />
    </SelectPersonaList>
  );
}
