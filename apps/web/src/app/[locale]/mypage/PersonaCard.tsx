/* eslint-disable @next/next/no-img-element */
import { memo } from 'react';
import type { Persona } from '@gitanimals/api';
import { cn } from '@gitanimals/ui-tailwind';
import { Loader2, Sparkles } from 'lucide-react';

import { getPersonaImage } from '@/utils/image';
import { formatTypeName } from '@/utils/typeName';

import { SelectedBadge } from './SelectedBadge';

interface Props {
  persona: Persona;
  isSelected: boolean;
  loading: boolean;
  onSelect: (persona: Persona) => void;
  /** 진화할 수 있으면 왼쪽 위에 표시 (내 펫) */
  showEvolvable?: boolean;
}

function PersonaCard({ persona, isSelected, loading, onSelect, showEvolvable }: Props) {
  const name = formatTypeName(persona.type);

  return (
    <button
      type="button"
      onClick={() => onSelect(persona)}
      disabled={loading}
      aria-pressed={isSelected}
      title={name}
      className={cn(cardStyle, isSelected && cardSelectedStyle)}
    >
      <img
        src={getPersonaImage(persona.type)}
        alt=""
        width={64}
        height={64}
        draggable={false}
        loading="lazy"
        decoding="async"
        className={cn(imageStyle, isSelected && 'opacity-100')}
      />
      <b className={cn(nameStyle, isSelected && 'font-bold')}>{name}</b>
      <span className="glyph12-regular text-white-alpha-75">Lv.{persona.level}</span>
      {showEvolvable && persona.isEvolutionable && (
        <Sparkles className="absolute top-[6px] left-[6px] text-brand-sky" size={16} aria-label="evolvable" />
      )}
      {isSelected && <SelectedBadge />}
      {loading && <Loader2 className="absolute inset-0 m-auto animate-spin text-white" size={24} />}
    </button>
  );
}

export const MemoizedPersonaCard = memo(PersonaCard);

const cardStyle = cn(
  'relative flex flex-col items-center gap-[2px] px-[4px] pt-[10px] pb-[8px] rounded-[14px] min-w-0',
  'bg-white-alpha-10 text-white transition-colors hover:bg-white-alpha-25 disabled:opacity-60',
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-white',
);

const cardSelectedStyle = 'bg-white-alpha-25';

const imageStyle =
  'w-[64px] h-[64px] object-contain [image-rendering:pixelated] opacity-75 mobile:w-[48px] mobile:h-[48px]';

const nameStyle = 'glyph12-regular font-medium max-w-full truncate';
