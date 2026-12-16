'use client';

import { OrderTypeSelect, SortDirectionSelect } from '@/components/SortSelect';

import { useSearchOptions } from '../useSearchOptions';

import { PersonaSearch } from './PersonaSearch';

export function DefaultTabRight() {
  const { searchOptions, onSearchOptionChange } = useSearchOptions();

  return (
    <div className="flex gap-[4px] items-center">
      <OrderTypeSelect
        value={searchOptions.orderType}
        onSelect={(option) => onSearchOptionChange('orderType', option)}
      />
      <SortDirectionSelect
        value={searchOptions.sortDirection}
        onSelect={(option) => onSearchOptionChange('sortDirection', option)}
      />
      <PersonaSearch
        onSelect={(option) => onSearchOptionChange('personaType', option)}
        selected={searchOptions.personaType}
      />
    </div>
  );
}
