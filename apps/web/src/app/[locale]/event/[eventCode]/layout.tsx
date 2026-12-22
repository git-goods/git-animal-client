import React from 'react';

import GNB from '@/components/GNB/GNB';

function EventLayout({ children, params }: { children: React.ReactNode; params: { eventCode: string } }) {
  return (
    <div>
      <GNB dark={params.eventCode === 'XMAS_2026'} eventPromo={false} />
      {children}
    </div>
  );
}

export default EventLayout;
