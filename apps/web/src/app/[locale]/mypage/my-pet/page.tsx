'use client';

import { useCallback, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { type Persona } from '@gitanimals/api';
import { userQueries } from '@gitanimals/react-query';
import { Button, cn } from '@gitanimals/ui-tailwind';
import { useSuspenseQuery } from '@tanstack/react-query';
import { toast } from 'sonner';

import Tabs from '@/components/Tabs/Tabs';
import TabsList from '@/components/Tabs/TabsList';
import TabsTrigger from '@/components/Tabs/TabsTrigger';
import { useClientUser } from '@/hooks/clientAuth';
import { trackEvent } from '@/lib/analytics';

import { SelectPersonaList, useSelectPersonaListContext } from '../PersonaList';

import { BULK_SELL_MAX, BulkSellPanel, isBulkSellable } from './BulkSellPanel';
import { MultiMergePanel } from './MultiMergePanel';
import { SinglePetPanel } from './SinglePetPanel';

type Selection = Map<string, Persona>;

function MypageMyPets() {
  const t = useTranslations('Mypage.Cleanup');
  const [selected, setSelected] = useState<Selection>(new Map());
  // 카드가 memo 라 핸들러는 고정하고 최신 선택은 ref 로 읽는다
  const selectedRef = useRef(selected);
  selectedRef.current = selected;

  const onSelectPersona = useCallback(
    (persona: Persona) => {
      trackEvent('click_persona_card', { page_name: 'mypage', location: 'my_pet' });
      const next = new Map(selectedRef.current);
      if (next.has(persona.id)) next.delete(persona.id);
      else if (next.size >= BULK_SELL_MAX) return toast(t('max', { max: BULK_SELL_MAX }));
      else next.set(persona.id, persona);
      setSelected(next);
    },
    [t],
  );

  return (
    <SelectPersonaList selectPersona={[...selected.keys()]} onSelectPersona={onSelectPersona} isSpecialEffect>
      <div className={containerStyle}>
        <section className="flex flex-col min-h-0">
          <SelectPersonaList.Toolbar showSearch showEvolvableFilter showLevelFilters />
          <SelectionActions selected={selected} onChange={setSelected} />
          <SelectPersonaList.CardGrid />
        </section>
        <section className={cn(panelStyle, selected.size === 0 && 'mobile:hidden')}>
          <SelectionPanel selected={selected} onChange={setSelected} />
        </section>
      </div>
    </SelectPersonaList>
  );
}

export default MypageMyPets;

function SelectionPanel({ selected, onChange }: { selected: Selection; onChange: (next: Selection) => void }) {
  if (selected.size === 0) return <Overview />;
  if (selected.size === 1) {
    const persona = [...selected.values()][0];
    return <SinglePetPanel key={persona.id} currentPersona={persona} reset={() => onChange(new Map())} />;
  }
  return <ManyPetsPanel selected={selected} onChange={onChange} />;
}

function ManyPetsPanel({ selected, onChange }: { selected: Selection; onChange: (next: Selection) => void }) {
  const t = useTranslations('Mypage.Cleanup');
  const [mode, setMode] = useState<'sell' | 'merge'>('sell');

  return (
    <div className="flex flex-col gap-[12px] min-h-0">
      <b className="glyph18-bold text-white">{t('selected', { count: selected.size, max: BULK_SELL_MAX })}</b>
      <Tabs value={mode} onValueChange={(value) => setMode(value as 'sell' | 'merge')}>
        <TabsList>
          <TabsTrigger value="sell">{t('mode-sell')}</TabsTrigger>
          <TabsTrigger value="merge">{t('mode-merge')}</TabsTrigger>
        </TabsList>
      </Tabs>
      {mode === 'sell' ? (
        <BulkSellPanel selected={selected} onChange={onChange} />
      ) : (
        <MultiMergePanel selected={selected} onChange={onChange} />
      )}
    </div>
  );
}

function Overview() {
  const t = useTranslations('Mypage.Cleanup');
  const { name } = useClientUser();
  const { data } = useSuspenseQuery(userQueries.allPersonasOptions(name));
  const { updateFilter } = useSelectPersonaListContext();
  const evolvable = data.personas.filter((p) => p.isEvolutionable).length;

  return (
    <div className="flex flex-col gap-[12px] text-white">
      <b className="glyph18-bold">{t('total', { count: data.personas.length })}</b>
      <span className="glyph14-regular text-white-alpha-75">{t('how-to')}</span>
      {evolvable > 0 && (
        <Button variant="outline" size="s" onClick={() => updateFilter({ evolvableOnly: true })}>
          {t('show-evolvable', { count: evolvable })}
        </Button>
      )}
    </div>
  );
}

function SelectionActions({ selected, onChange }: { selected: Selection; onChange: (next: Selection) => void }) {
  const t = useTranslations('Mypage.Cleanup');
  const { filteredList } = useSelectPersonaListContext();

  const selectAll = () => {
    const next = new Map(selected);
    // 레벨 높은 펫이 먼저 골라지지 않게 낮은 레벨부터 채운다
    const candidates = filteredList.filter(isBulkSellable).sort((a, b) => Number(a.level) - Number(b.level));
    for (const persona of candidates) {
      if (next.size >= BULK_SELL_MAX) {
        toast(t('max', { max: BULK_SELL_MAX }));
        break;
      }
      next.set(persona.id, persona);
    }
    onChange(next);
  };

  return (
    <div className="flex items-center gap-[8px] mb-[10px]">
      <Button variant="outline" size="s" onClick={selectAll}>
        {t('select-all')}
      </Button>
      <Button variant="outline" size="s" onClick={() => onChange(new Map())} disabled={selected.size === 0}>
        {t('clear')}
      </Button>
    </div>
  );
}

const containerStyle = cn(
  'grid grid-cols-[minmax(0,1fr)_300px] p-[20px] h-[calc(100vh-var(--header-height)-80px)] min-h-[480px]',
  'mobile:flex mobile:flex-col mobile:h-auto mobile:p-[16px] mobile:pb-[160px]',
);

// 폴더 판 안에서 상자를 겹치지 않도록 세로선으로만 나눈다. 모바일은 화면 아래에 띄운다
const panelStyle = cn(
  'flex flex-col min-h-0 ml-[24px] pl-[24px] border-0 border-l border-solid border-white-alpha-10',
  'mobile:fixed mobile:inset-x-0 mobile:bottom-0 mobile:z-floating mobile:m-0 mobile:max-h-[50vh] mobile:overflow-y-auto',
  // 오른쪽 아래 전역 피드백 버튼 자리는 비운다
  'mobile:border-l-0 mobile:border-t mobile:bg-green-500 mobile:p-[16px] mobile:pr-[80px]',
);
