import { IconInfoCircle } from '@tabler/icons-react';
import { AppInfoCard } from '@/shared/components/content/AppInfoCard';
import { AppInfoCardRow } from '@/shared/components/content/AppInfoCardRow';
import { AppInfoCardSectionTitle } from '@/shared/components/content/AppInfoCardSectionTitle';
import { Separator } from '@/shared/components/ui/separator';
import type { SpeciesDetails } from '../../types/species';

type CatchStatisticsCardProps = {
  species: SpeciesDetails;
};

export function CatchStatisticsCard({ species }: CatchStatisticsCardProps) {
  return (
    <AppInfoCard
      title="Catch Statistics"
      data-test="catch-stats-statistics-card"
      description={`Total number of ${species.name} in accounts across the game`}
    >
      <AppInfoCardSectionTitle
        title="Global"
        iconTooltipText="Global numbers are updated once per day"
        icon={IconInfoCircle}
      />
      <AppInfoCardRow
        title="Regular"
        text={species.catchStatistics.global.regular.toString()}
      />
      <AppInfoCardRow
        title="Shiny"
        text={species.catchStatistics.global.shiny.toString()}
      />
      <Separator />
      <AppInfoCardSectionTitle title="Your account" />
      <AppInfoCardRow
        title="Regular"
        text={species.catchStatistics.currentUser.regular.toString()}
      />
      <AppInfoCardRow
        title="Shiny"
        text={species.catchStatistics.currentUser.shiny.toString()}
      />
    </AppInfoCard>
  );
}
