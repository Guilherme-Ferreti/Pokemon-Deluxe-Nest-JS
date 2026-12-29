import { Badge } from '@/shared/components/ui/badge';
import type { MissionDifficulty } from '../types/missions';

type MissionDifficultyBadgeProps = {
  difficulty: MissionDifficulty;
};

const labels = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

const classes = {
  easy: 'border-green-200 bg-green-100 text-green-800 dark:border-green-900 dark:bg-green-950 dark:text-green-300',
  medium:
    'border-yellow-200 bg-yellow-100 text-yellow-800 dark:border-yellow-900 dark:bg-yellow-950 dark:text-yellow-300',
  hard: 'border-red-200 bg-red-100 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-300',
};

export function MissionDifficultyBadge({
  difficulty,
}: MissionDifficultyBadgeProps) {
  return (
    <Badge
      className={classes[difficulty]}
      variant="outline"
    >
      {labels[difficulty]}
    </Badge>
  );
}
