'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { X } from 'lucide-react';

import { XMAS_2026, XMAS_PETS } from '@/app/[locale]/event/(xmas-2026)/event';
import { PetImg } from '@/app/[locale]/event/(xmas-2026)/PetImg';
import { Link } from '@/i18n/routing';

const POPUP_DAY_KEY = 'xmas-2026-popup-day';
const PILL_CLOSED_KEY = 'xmas-2026-pill-closed';
const seoulDay = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });

type View = 'none' | 'popup' | 'pill';

// 크리스마스 이벤트 홍보. 하루 첫 방문엔 팝업이 열려 있고, 닫으면 그날은 왼쪽 아래 바로가기만 남는다.
export function XmasEventPromo({ pill }: { pill: boolean }) {
  const t = useTranslations('Layout');
  const [view, setView] = useState<View>('none');

  // localStorage 는 브라우저에서만 읽혀서 마운트 뒤에 판단한다(서버 HTML 과 어긋나지 않게)
  useEffect(() => {
    if (Date.now() >= XMAS_2026.endAt.getTime()) return;
    if (localStorage.getItem(POPUP_DAY_KEY) !== seoulDay()) return setView('popup');
    if (pill && !localStorage.getItem(PILL_CLOSED_KEY)) setView('pill');
  }, [pill]);

  const closePopup = () => {
    localStorage.setItem(POPUP_DAY_KEY, seoulDay());
    setView(pill && !localStorage.getItem(PILL_CLOSED_KEY) ? 'pill' : 'none');
  };

  useEffect(() => {
    if (view !== 'popup') return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closePopup();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const href = `/event/${XMAS_2026.code}`;

  if (view === 'popup')
    return (
      <div
        role="presentation"
        className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 p-[16px]"
        onClick={(e) => e.target === e.currentTarget && closePopup()}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="xmas-promo-title"
          className="w-[440px] max-w-full overflow-hidden rounded-[8px] border border-solid border-[#333] bg-black font-mono text-[14px] text-[#d4d4d4] shadow-[0_12px_40px_#000c]"
        >
          <div className="flex items-center gap-[6px] bg-[#181818] px-[12px] py-[8px] text-[12px] text-[#9d9d9d]">
            <span className="size-[10px] rounded-full bg-[#ff5f57]" />
            <span className="size-[10px] rounded-full bg-[#febc2e]" />
            <span className="size-[10px] rounded-full bg-[#28c840]" />
            <span className="mx-auto">xmas-2026 — gitanimals</span>
            <button
              type="button"
              aria-label="close"
              className="flex cursor-pointer hover:text-white"
              onClick={closePopup}
            >
              <X size={14} />
            </button>
          </div>
          <div className="px-[20px] pb-[20px] pt-[16px]">
            <p className="text-[rgba(255,255,255,0.42)]">$ ./draw.sh</p>
            <p id="xmas-promo-title" className="mt-[6px] break-keep text-[16px] font-bold text-white">
              {t('event-popup-title')}
            </p>
            <div className="mt-[16px] flex items-end justify-between">
              {XMAS_PETS.map(({ type }) => (
                <PetImg key={type} type={type} size={64} />
              ))}
            </div>
            <p className="mt-[10px] text-brand-canary">POLAR_BEAR ★ 1% · ~12/31</p>
            <Link
              href={href}
              onClick={() => localStorage.setItem(POPUP_DAY_KEY, seoulDay())}
              className="mt-[16px] block border border-solid border-brand-canary py-[10px] text-center text-brand-canary hover:bg-brand-canary hover:text-black focus-visible:bg-brand-canary focus-visible:text-black"
            >
              {t('event-popup-cta')}
            </Link>
            <button
              type="button"
              className="mt-[10px] w-full cursor-pointer text-center text-[12px] text-[#888] hover:text-white"
              onClick={closePopup}
            >
              {t('event-popup-later')}
            </button>
          </div>
        </div>
      </div>
    );

  if (view === 'pill')
    return (
      <div className="fixed bottom-[20px] left-[20px] z-header flex items-center gap-[4px] rounded-[6px] border border-solid border-[#333] bg-black py-[8px] pl-[14px] pr-[6px] font-mono text-[14px] text-brand-canary shadow-[0_6px_20px_#0008] mobile:bottom-[12px] mobile:left-[12px] mobile:text-[12px]">
        <Link href={href} className="hover:underline">
          {t('event-pill')}
        </Link>
        <button
          type="button"
          aria-label="close"
          className="flex cursor-pointer p-[4px] text-[#888] hover:text-white"
          onClick={() => {
            localStorage.setItem(PILL_CLOSED_KEY, '1');
            setView('none');
          }}
        >
          <X size={14} />
        </button>
      </div>
    );

  return null;
}
