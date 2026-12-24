import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { RecapView } from './_recap/RecapView';

interface Params {
  username: string;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const t = await getTranslations('Recap');
  const title = t('meta-title', { username: decodeURIComponent(params.username) });
  const description = t('meta-description');
  return { title, description, openGraph: { title, description }, twitter: { title, description } };
}

function RecapPage({ params }: { params: Params }) {
  return (
    <Suspense>
      <RecapView username={decodeURIComponent(params.username)} />
    </Suspense>
  );
}

export default RecapPage;
