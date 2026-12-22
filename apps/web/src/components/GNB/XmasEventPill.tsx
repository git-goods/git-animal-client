'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { X } from 'lucide-react';

import { XMAS_2026 } from '@/app/[locale]/event/(xmas-2026)/event';
import { Link } from '@/i18n/routing';

const CLOSED_KEY = 'xmas-2026-pill-closed';

// 알림 종을 열지 않아도 보이게, 모든 화면 왼쪽 아래에 이벤트 바로가기를 띄운다. 닫으면 이 브라우저에선 다시 안 뜬다.
export function XmasEventPill() {
  const t = useTranslations('Layout');
  const [show, setShow] = useState(false);

  // localStorage 는 브라우저에서만 읽혀서 마운트 뒤에 판단한다(서버 HTML 과 어긋나지 않게)
  useEffect(() => {
    setShow(Date.now() < XMAS_2026.endAt.getTime() && !localStorage.getItem(CLOSED_KEY));
  }, []);

  if (!show) return null;
  return (
    <div className="fixed bottom-[20px] left-[20px] z-header flex items-center gap-[4px] rounded-[6px] border border-solid border-[#333] bg-black py-[8px] pl-[14px] pr-[6px] font-mono text-[14px] text-brand-canary shadow-[0_6px_20px_#0008] mobile:bottom-[12px] mobile:left-[12px] mobile:text-[12px]">
      <Link href={`/event/${XMAS_2026.code}`} className="hover:underline">
        {t('event-pill')}
      </Link>
      <button
        type="button"
        aria-label="close"
        className="flex cursor-pointer p-[4px] text-[#888] hover:text-white"
        onClick={() => {
          localStorage.setItem(CLOSED_KEY, '1');
          setShow(false);
        }}
      >
        <X size={14} />
      </button>
    </div>
  );
}
