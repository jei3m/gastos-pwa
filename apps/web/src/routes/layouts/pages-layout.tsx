import { Suspense } from 'react';
import { Outlet } from 'react-router';
import Navbar from '@/components/custom/navbar';
import StickySidebar from '@/components/custom/sticky-sidebar';
import { Dock } from '@/components/custom/dock';
import { Toaster } from '@/components/ui/toast';
import Loader from '@/components/custom/loader';

export default function PagesLayout() {
  return (
    <Suspense fallback={<Loader />}>
      <div className="w-full">
        <div className="mx-auto w-full px-0 md:px-4">
          <div className="md:hidden">
            <Navbar />
          </div>
          <div className="grid grid-cols-1 gap-0 md:gap-3 lg:grid-cols-[1fr_minmax(0,600px)_1fr]">
            <StickySidebar />
            <main className="mx-auto w-full max-w-[600px]">
              <Outlet />
            </main>
          </div>
        </div>
        <Toaster />
        <Dock showLabels={true} />
      </div>
    </Suspense>
  );
}
