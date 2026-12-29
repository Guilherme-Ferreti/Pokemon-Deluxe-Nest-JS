import { IconUser } from '@tabler/icons-react';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/shared/components/ui/avatar';

type TrainerAvatarProps = {
  name: string;
  sprite?: string | null;
};

export function TrainerAvatar({ name, sprite }: TrainerAvatarProps) {
  return (
    <Avatar className="size-12 rounded-lg">
      {sprite ? (
        <AvatarImage
          src={sprite}
          alt={name}
        />
      ) : null}
      <AvatarFallback className="rounded-lg">
        <IconUser className="size-5" />
      </AvatarFallback>
    </Avatar>
  );
}
