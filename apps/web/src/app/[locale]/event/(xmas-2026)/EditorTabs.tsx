import type { ReactNode } from 'react';
import { cn } from '@gitanimals/ui-tailwind';

export function EditorTabs<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: T; label: ReactNode }[];
  active: T;
  onChange: (id: T) => void;
}) {
  return (
    <div className="flex h-[2.2em] flex-none bg-[#181818] font-[system-ui] text-[0.9em] mobile:hidden" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={tab.id === active}
          className={cn(
            'flex cursor-pointer items-center gap-[0.4em] whitespace-nowrap border-0 border-r border-solid border-[#2a2a2a] px-[1.1em] text-[#8b8b8b] hover:text-[#ddd]',
            tab.id === active && 'border-t border-t-[#7dff9b] bg-black text-white hover:text-white',
          )}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
