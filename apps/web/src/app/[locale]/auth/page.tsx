'use client';

import { useTranslations } from 'next-intl';
import { motion, useReducedMotion } from 'framer-motion';

import LoginButton from './LoginButton';

const GROUND_WIDTH = 240;
const TURTLE_WIDTH = 92;
const WALK_RANGE = (GROUND_WIDTH - TURTLE_WIDTH) / 2;

function JWTPage({
  searchParams,
}: {
  searchParams: {
    jwt: string;
  };
}) {
  const t = useTranslations('Auth');
  const reduceMotion = useReducedMotion();
  const jwtToken = searchParams.jwt;
  // Visiting /auth directly (no ?jwt=) leaves jwtToken undefined; guard the
  // split so the page doesn't crash with "Cannot read properties of undefined".
  const token = jwtToken?.split(' ')[1];

  return (
    <div className="fixed inset-0 z-loading flex flex-col items-center justify-center bg-gray-000">
      <div className="overflow-hidden" style={{ width: GROUND_WIDTH }}>
        <motion.img
          src="/auth/turtle.svg"
          alt=""
          width={TURTLE_WIDTH}
          height={65}
          className="mx-auto block"
          animate={reduceMotion ? undefined : { x: [-WALK_RANGE, WALK_RANGE], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 4, ease: 'linear', repeat: Infinity, times: [0, 0.1, 0.9, 1] }}
        />
      </div>
      <div className="border-0 border-t-[3px] border-dashed border-white-alpha-25" style={{ width: GROUND_WIDTH }} />
      <p className="mt-[24px] glyph16-bold text-white-alpha-90">{t('loginLoading')}</p>
      <div className="invisible">
        <LoginButton token={token} />
      </div>
    </div>
  );
}

export default JWTPage;
