import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { AppLogo } from '@/shared/components/layout/AppLogo';
import { routes } from '@/shared/lib/routes';
import { useLayoutSprites } from '../hooks/useLayoutSprites';

type AuthLayoutProps = {
  children?: ReactNode;
};

export function AuthLayout({ children }: AuthLayoutProps) {
  const sprites = useLayoutSprites();

  return (
    <div className="grid min-h-screen bg-card lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <Link
            className="flex items-center gap-2 font-medium"
            to={routes.home()}
          >
            <AppLogo className="w-35" />
          </Link>
        </div>
        <main className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">{children}</div>
        </main>
      </div>
      <div className="relative hidden overflow-hidden lg:block">
        <div
          className="absolute inset-0 grid grid-cols-7 place-items-center bg-muted p-6"
          data-test="auth-layout__sprites"
        >
          {sprites.data?.map((sprite) => (
            <img
              key={sprite}
              alt=""
              loading="lazy"
              src={sprite}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
