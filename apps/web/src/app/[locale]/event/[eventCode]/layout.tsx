import React from 'react';

import GNB from '@/components/GNB/GNB';

export async function generateMetadata({ params }: { params: { eventCode: string } }) {
  return {
    openGraph: {
      images: [
        {
          url: `/event/${params.eventCode}/og-image.png`,
        },
      ],
    },
  };
}

function EventLayout({ children, params }: { children: React.ReactNode; params: { eventCode: string } }) {
  return (
    <div>
      <GNB dark={params.eventCode === 'XMAS_2026'} />
      {children}
    </div>
  );
}

export default EventLayout;
