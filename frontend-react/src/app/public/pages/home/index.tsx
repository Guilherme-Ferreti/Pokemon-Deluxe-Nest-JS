import {
  IconArrowsExchange,
  IconBuildingCastle,
  IconChecklist,
  IconEgg,
  IconMap,
  IconTrophy,
} from '@tabler/icons-react';
import { Link } from 'react-router';
import { useSession } from '@/app/auth/hooks/useSession';
import { AppSection } from '@/shared/components/content/AppSection';
import { AppSectionHeading } from '@/shared/components/content/AppSectionHeading';
import { AppButton } from '@/shared/components/form/AppButton';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { routes } from '@/shared/lib/routes';
import { cn } from '@/shared/lib/utils';

const description =
  'A Pokémon game you play in your browser. Catch Pokémon, battle trainers and gyms, and trade with other players.';

const features = [
  { icon: IconMap, label: 'Explore areas and catch Pokémon' },
  { icon: IconTrophy, label: 'Battle trainers and gyms' },
  { icon: IconBuildingCastle, label: 'Climb the Battle Tower' },
  { icon: IconArrowsExchange, label: 'Trade with other players' },
  { icon: IconEgg, label: 'Hatch eggs' },
  { icon: IconChecklist, label: 'Complete daily missions' },
];

export function HomePage() {
  const session = useSession();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3.5 sm:px-6">
          <Link
            className="flex items-center gap-2.5 text-lg font-bold text-foreground"
            to={routes.home()}
          >
            <img
              className="size-7"
              src="/assets/logo-icon.png"
              alt=""
            />{' '}
            Pokémon Deluxe
          </Link>
          <nav
            className={cn(
              'ml-auto flex flex-wrap items-center gap-2',
              session.isLoading && 'invisible',
            )}
            aria-label="Account"
          >
            {session.user ? (
              <>
                <span
                  className="px-2 font-medium"
                  data-test="home__header-user-name"
                >
                  {session.user.name}
                </span>
                <AppButton
                  size="lg"
                  variant="outline"
                  data-test="home__header-logout-button"
                  loading={session.isLoggingOut}
                  onClick={session.logout}
                >
                  Log out
                </AppButton>
              </>
            ) : (
              <>
                <Button
                  asChild
                  size="lg"
                  variant="ghost"
                >
                  <Link
                    data-test="home__header-login-link"
                    to="/login"
                  >
                    Log in
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                >
                  <Link
                    data-test="home__header-registration-link"
                    to="/registration"
                  >
                    Create an account
                  </Link>
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-1">
        <section aria-labelledby="hero-title">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-8 px-4 py-12 sm:gap-12 sm:px-6 sm:py-20">
            <div className="flex min-w-0 flex-[1_1_20rem] flex-col gap-5">
              <h1
                className="text-4xl leading-none font-bold tracking-tight sm:text-5xl"
                id="hero-title"
              >
                Pokémon Deluxe
              </h1>
              <p className="max-w-md text-lg leading-relaxed text-muted-foreground">
                {description}
              </p>
              <div
                className={cn(
                  'flex flex-wrap gap-3',
                  session.isLoading && 'invisible',
                )}
              >
                {session.user ? (
                  <Button
                    asChild
                    size="lg"
                  >
                    <Link
                      data-test="home__hero-dashboard-link"
                      to={routes.dashboard()}
                    >
                      Go to dashboard
                    </Link>
                  </Button>
                ) : (
                  <>
                    <Button
                      asChild
                      size="lg"
                    >
                      <Link
                        data-test="home__hero-registration-link"
                        to="/registration"
                      >
                        Create an account
                      </Link>
                    </Button>
                    <Button
                      asChild
                      size="lg"
                      variant="outline"
                    >
                      <Link
                        data-test="home__hero-login-link"
                        to="/login"
                      >
                        Log in
                      </Link>
                    </Button>
                  </>
                )}
              </div>
            </div>
            <img
              className="h-auto w-full max-w-175 min-w-0 flex-[2_1_35rem] rounded-2xl border shadow-xl"
              src="/assets/home/battle.webp"
              width="1464"
              height="800"
              alt="A battle in Pokémon Deluxe: Shiny Charizard against a wild Arceus, with your team on the left, the moves below and the battle log on the right"
            />
          </div>
        </section>
        <div className="border-y bg-background">
          <AppSection className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <AppSectionHeading
              id="features-title"
              title="What you can do"
            />
            <ul
              className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-3"
              aria-labelledby="features-title"
              data-test="home__feature-list"
            >
              {features.map((feature) => (
                <li key={feature.label}>
                  <Card className="h-full flex-row items-center gap-3 px-4 py-3.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                      <feature.icon
                        className="size-5"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="font-medium">{feature.label}</span>
                  </Card>
                </li>
              ))}
            </ul>
          </AppSection>
        </div>
        <AppSection className="mx-auto max-w-6xl px-4 pt-10 pb-2 sm:px-6">
          <AppSectionHeading
            id="credits-title"
            title="Credits"
          />
          <ul
            className="grid grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] gap-3"
            aria-labelledby="credits-title"
          >
            <li>
              <Card className="h-full gap-1 p-4 text-sm leading-normal">
                <a
                  className="font-semibold text-primary hover:underline"
                  href="https://pokeapi.co/"
                >
                  PokéAPI
                </a>
                <span className="text-muted-foreground">
                  Pokémon, move and type data.
                </span>
              </Card>
            </li>
            <li>
              <Card className="h-full gap-1 p-4 text-sm leading-normal">
                <a
                  className="font-semibold text-primary hover:underline"
                  href="https://sprites.pmdcollab.org/"
                >
                  PMD Sprite Repository
                </a>
                <span className="text-muted-foreground">
                  Portraits and sprites by the PMDCollab artists.{' '}
                  <a
                    className="text-primary underline"
                    href="https://github.com/PMDCollab/SpriteCollab/blob/master/credit_names.txt"
                  >
                    See every contributor
                  </a>
                  .
                </span>
              </Card>
            </li>
          </ul>
        </AppSection>
      </main>
      <footer className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
        <p className="text-sm text-muted-foreground">
          A fan-made game, not affiliated with Nintendo, Game Freak or The
          Pokémon Company.
        </p>
      </footer>
    </div>
  );
}
