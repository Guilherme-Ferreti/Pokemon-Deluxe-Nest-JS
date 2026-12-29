import { Outlet, ScrollRestoration } from 'react-router';
import { TheToaster } from '@/shared/components/layout/TheToaster';

export function App() {
  return (
    <>
      <Outlet />
      <TheToaster />
      <ScrollRestoration />
    </>
  );
}
