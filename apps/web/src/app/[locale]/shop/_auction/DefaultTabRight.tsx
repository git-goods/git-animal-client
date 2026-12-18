'use client';

import { PersonaSearch } from './PersonaSearch';
import { OrderTypeSelect, SortDirectionSelect } from './SortSelect';
import { useSearchOptions } from './useSearchOptions';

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
