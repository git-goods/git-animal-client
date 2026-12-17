'use client';

import { useCallback, useState } from 'react';
import { useTranslations } from 'next-intl';
import { type Persona } from '@gitanimals/api';
import { cn } from '@gitanimals/ui-tailwind';

import { SelectPersonaList } from '../PersonaList';

import { SelectedPetTable } from './SelectedPetTable';

function MypageMyPets() {
  const t = useTranslations('Mypage');
  const [selectPersona, setSelectPersona] = useState<Persona | null>(null);

  const initSelectPersonas = useCallback((list: Persona[]) => {
    setSelectPersona((prev) => (prev ? prev : list[0] ?? null));
  }, []);

  return (
    <div className={panelStyle}>
      <SelectedPetTable currentPersona={selectPersona} reset={() => setSelectPersona(null)} />
      <section className={selectPetContainerStyle}>
        <h2 className="heading">{t('pet-list')}</h2>

        <div className={petListBoxStyle}>
          <SelectPersonaList
            selectPersona={selectPersona ? [selectPersona.id] : []}
            onSelectPersona={(persona) => setSelectPersona(persona)}
            initSelectPersonas={initSelectPersonas}
            isSpecialEffect
          >
            <SelectPersonaList.Toolbar showSearch showEvolvableFilter />
            <SelectPersonaList.InventoryGrid rows="auto" minRows={2} />
          </SelectPersonaList>
        </div>
      </section>

      <p className={captionMessageStyle}>{t('sell-to-other')}</p>
    </div>
  );
}

export default MypageMyPets;

// 사이드바가 있던 때의 오른쪽 판 모양을 그대로 둔다. 본문은 성장 기능이 들어올 때 다시 설계한다
const panelStyle = cn(
  'flex flex-col mx-[32px] mb-[32px] rounded-[16px] bg-white-alpha-10 [backdrop-filter:blur(7px)] p-[24px]',
  'mobile:mx-[16px] mobile:mb-0 mobile:p-0 mobile:bg-transparent mobile:rounded-none',
);

const captionMessageStyle =
  'glyph18-regular text-white-alpha-75 mt-[16px] opacity-0 animate-[fadeIn_0.5s_ease-in-out_5s_forwards]';

const petListBoxStyle = 'h-[calc(100vh-424px)] min-h-0 flex flex-col';

const selectPetContainerStyle = 'relative [&_.heading]:glyph18-bold [&_.heading]:text-white [&_.heading]:mb-[16px]';
