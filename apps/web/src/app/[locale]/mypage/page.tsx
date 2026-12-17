import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { FarmType } from './(github-custom)/FarmType';
import { LineType } from './(github-custom)/LineType';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('page');

  return {
    title: t('mypage'),
  };
}

function Mypage({ searchParams }: { searchParams: { type?: string } }) {
  return searchParams?.type === 'line-type' ? <LineType /> : <FarmType />;
}

export default Mypage;
