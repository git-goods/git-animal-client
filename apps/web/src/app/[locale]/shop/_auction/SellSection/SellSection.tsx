'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { Persona } from '@gitanimals/api';

import PetList from './PetList';
import SellInputRow from './SellInputRow';

function SellSection() {
  const t = useTranslations('Shop');
  const [selectPersona, setSelectPersona] = useState<Persona | null>(null);

  return (
    <div className="flex flex-col flex-1 min-h-0 mobile:mt-[32px]">
      {selectPersona && <SellInputRow item={selectPersona} initPersona={() => setSelectPersona(null)} />}
      <h3 className="glyph18-bold mb-[16px] text-white mobile:glyph15-bold mobile:mb-[8px] mobile:mt-[28px]">
        {t('my-pets')}
      </h3>
      <PetList selectedPersona={selectPersona} onProductClick={setSelectPersona} />
    </div>
  );
}

export default SellSection;
