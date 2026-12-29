import type { ComponentProps, ReactNode } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';

type AppInfoCardProps = ComponentProps<typeof Card> & {
  title: string;
  description?: string;
  children?: ReactNode;
};

export function AppInfoCard({
  title,
  description,
  children,
  ...props
}: AppInfoCardProps) {
  return (
    <Card
      className="gap-4"
      {...props}
    >
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">{children}</CardContent>
    </Card>
  );
}
