import { useTranslations } from 'next-intl';

export function PetPanelHeader({ count }: { count: string }) {
  const t = useTranslations('Mypage');

  return (
    <div className="flex items-baseline justify-between mb-[10px]">
      <h2 className="glyph15-bold text-white">{t('my-pets')}</h2>
      <span className="glyph14-bold text-brand-canary">{count}</span>
    </div>
  );
}
