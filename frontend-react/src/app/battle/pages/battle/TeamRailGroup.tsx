import { useId, type ReactNode } from 'react';

type TeamRailGroupProps = {
  heading: string;
  children?: ReactNode;
};

export function TeamRailGroup({ heading, children }: TeamRailGroupProps) {
  const headingId = useId();

  return (
    <section
      className="flex flex-col gap-1.5"
      aria-labelledby={headingId}
    >
      <h3
        className="text-xxs font-bold tracking-wider text-muted-foreground uppercase"
        id={headingId}
      >
        {heading}
      </h3>
      {children}
    </section>
  );
}
