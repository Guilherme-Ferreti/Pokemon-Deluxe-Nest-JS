import { cn } from '@/shared/lib/utils';

type AppLogoProps = {
  className?: string;
};

export function AppLogo({ className }: AppLogoProps) {
  return (
    <img
      className={cn('max-h-40', className)}
      src="/assets/logo.png"
      alt="Pokémon Deluxe"
    />
  );
}
