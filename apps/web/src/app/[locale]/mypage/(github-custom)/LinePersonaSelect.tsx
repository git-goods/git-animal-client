'use client';

import { useTranslations } from 'next-intl';

import { trackEvent } from '@/lib/analytics';

import { SelectPersonaList } from '../PersonaList';

import { PetPanelHeader } from './PetPanelHeader';

interface Props {
  selectPersona: string | null;
  onChangePersona: (personaId: string) => void;
}

export const LinePersonaSelect = ({ selectPersona, onChangePersona }: Props) => {
  const t = useTranslations('Mypage');

  return (
    <SelectPersonaList
      selectPersona={selectPersona ? [selectPersona] : []}
      onSelectPersona={(persona) => {
        trackEvent('mypage_change_pet', { type: 'line' });
        onChangePersona(persona.id);
      }}
    >
      <PetPanelHeader count={t('line-pet-count')} />
      <SelectPersonaList.Toolbar showSearch />
      <SelectPersonaList.CardGrid />
    </SelectPersonaList>
  );
};
