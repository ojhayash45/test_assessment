import React, { Suspense } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { FullPageLoader } from '@/components/common/Loader';

export function HomePage() {
  return (
    <Suspense fallback={<FullPageLoader />}>
      <AppLayout />
    </Suspense>
  );
}

export default HomePage;
