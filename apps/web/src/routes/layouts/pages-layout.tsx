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
        <Navbar />
        <div className="grid grid-cols-1 justify-center gap-0 px-0 md:px-4 md:gap-3 lg:grid-cols-[260px_minmax(0,600px)]">
          <StickySidebar />
          <main className="mx-auto w-full max-w-none">
            <Outlet />
          </main>
        </div>
        <Toaster />
        <Dock showLabels={true} />
      </div>
    </Suspense>
  );
}
