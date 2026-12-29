import { IconSearch, IconUsers } from '@tabler/icons-react';
import { useState } from 'react';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { AppInput } from '@/shared/components/form/AppInput';
import { AppPageHeader } from '@/shared/components/layout/AppPageHeader';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { AuthenticatedLayout } from '@/shared/layouts/AuthenticatedLayout';
import { routes } from '@/shared/lib/routes';
import { useTrainers } from '../../hooks/useTrainers';
import { TrainersTabs } from './TrainersTabs';
import { TrainerChallengeContext } from '../../hooks/useTrainerChallenge';

const breadcrumbs = [
  { name: 'Trainers', to: routes.trainers() },
  { name: 'List' },
];

export function TrainersPage() {
  const trainers = useTrainers();

  const [search, setSearch] = useState('');

  return (
    <TrainerChallengeContext value={trainers.challenge}>
      <AuthenticatedLayout breadcrumbs={breadcrumbs}>
        <AppPageHeader
          title="Trainers"
          description="Battle trainers to earn money. Stronger trainers pay more."
        >
          <AppInput
            className="w-full sm:w-64"
            value={search}
            onValueChange={setSearch}
            type="search"
            name="trainer-search"
            placeholder="Search by name"
            icon={IconSearch}
          />
        </AppPageHeader>
        {trainers.hasFailed ? (
          <AppErrorState
            title="We couldn't load the trainers"
            data-test="trainers__error-state"
            icon={IconUsers}
            onRetry={trainers.reload}
          />
        ) : trainers.data ? (
          <TrainersTabs
            list={trainers.data}
            search={search}
          />
        ) : (
          <AppSkeletonGroup
            className="flex flex-col gap-4"
            label="Loading the trainers"
          >
            <Skeleton className="h-9 w-full max-w-md" />
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton
                className="h-24 rounded-xl"
                key={index}
              />
            ))}
          </AppSkeletonGroup>
        )}
      </AuthenticatedLayout>
    </TrainerChallengeContext>
  );
}
