import { IconEye } from '@tabler/icons-react';
import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { TrainerAvatar } from '@/shared/components/game/TrainerAvatar';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogScrollContent,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog';
import { formatMoney } from '@/shared/lib/utils';
import type { Trainer } from '../../types/trainer';
import { TrainerChallengeButton } from './TrainerChallengeButton';

type TrainerTeamDialogProps = {
  trainer: Trainer;
};

export function TrainerTeamDialog({ trainer }: TrainerTeamDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          aria-label={`View ${trainer.name}'s team`}
          data-test={`trainer-${trainer.slug}-team-dialog__open-button`}
        >
          <IconEye /> Team
        </Button>
      </DialogTrigger>
      <DialogScrollContent
        className="sm:max-w-xl"
        data-test="trainer-team-dialog"
      >
        <DialogHeader className="flex-row items-center gap-3 text-left">
          <TrainerAvatar
            name={trainer.name}
            sprite={trainer.sprite}
          />
          <div className="flex flex-col gap-0.5">
            <DialogTitle>{trainer.name}'s team</DialogTitle>
            <DialogDescription className="tabular-nums">
              {trainer.team.length} Pokémon · pays {formatMoney(trainer.payout)}
            </DialogDescription>
          </div>
        </DialogHeader>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2">
          {trainer.team.map((member) => (
            <li
              className="flex flex-col items-center gap-1 rounded-lg border p-3 text-center"
              key={member.id}
            >
              <SpeciesPortrait
                className="size-10"
                url={member.portrait}
                name={member.name}
              />
              <span className="text-sm font-semibold">{member.name}</span>
              <span className="text-xs text-muted-foreground tabular-nums">
                Lv {member.level}
              </span>
              <PokemonTypeBadges types={member.types} />
            </li>
          ))}
        </ul>
        <DialogFooter>
          <DialogClose asChild>
            <Button
              type="button"
              variant="outline"
            >
              Close
            </Button>
          </DialogClose>
          <TrainerChallengeButton
            data-test="trainer-team-dialog__challenge-button"
            trainerId={trainer.id}
          />
        </DialogFooter>
      </DialogScrollContent>
    </Dialog>
  );
}
