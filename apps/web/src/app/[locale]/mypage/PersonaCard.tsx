/* eslint-disable @next/next/no-img-element */
import { memo } from 'react';
import type { Persona } from '@gitanimals/api';
import { cn } from '@gitanimals/ui-tailwind';
import { Check, Loader2 } from 'lucide-react';

import { getPersonaImage } from '@/utils/image';
import { formatTypeName } from '@/utils/typeName';

interface Props {
  persona: Persona;
  isSelected: boolean;
  loading: boolean;
  onClick: () => void;
}

function PersonaCard({ persona, isSelected, loading, onClick }: Props) {
  const name = formatTypeName(persona.type);

  return (
    <button
      type="button"
      onClick={onClick}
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
        className={cn(imageStyle, isSelected && 'opacity-100')}
      />
      <b className={cn(nameStyle, isSelected && 'font-bold')}>{name}</b>
      <span className="glyph12-regular text-white-alpha-75">Lv.{persona.level}</span>
      {isSelected && (
        <span className={checkStyle} aria-hidden>
          <Check size={11} strokeWidth={4} />
        </span>
      )}
      {loading && <Loader2 className="absolute inset-0 m-auto animate-spin text-white" size={24} />}
    </button>
  );
}

export const MemoizedPersonaCard = memo(
  PersonaCard,
  (prev, next) =>
    prev.isSelected === next.isSelected &&
    prev.loading === next.loading &&
    prev.persona.id === next.persona.id &&
    prev.persona.level === next.persona.level,
);

const cardStyle = cn(
  'relative flex flex-col items-center gap-[2px] px-[4px] pt-[10px] pb-[8px] rounded-[14px] min-w-0',
  'bg-white-alpha-10 text-white transition-colors hover:bg-white-alpha-25 disabled:opacity-60',
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-white',
);

const cardSelectedStyle = 'bg-white-alpha-25';

const imageStyle =
  'w-[64px] h-[64px] object-contain [image-rendering:pixelated] opacity-75 mobile:w-[48px] mobile:h-[48px]';

const nameStyle = 'glyph12-regular font-medium max-w-full truncate';

const checkStyle =
  'absolute top-[6px] right-[6px] w-[18px] h-[18px] rounded-full grid place-items-center bg-brand-canary text-black shadow-[0_1px_2px_rgba(0,0,0,0.25)]';
