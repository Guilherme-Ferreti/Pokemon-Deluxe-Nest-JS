type MoveNameLabelProps = {
  name: string;
  isZMove: boolean;
  isDynamaxMove: boolean;
  className?: string;
};

export function MoveNameLabel({
  name,
  isZMove,
  isDynamaxMove,
  className,
}: MoveNameLabelProps) {
  return (
    <span className={className}>
      {name}{' '}
      {(isZMove || isDynamaxMove) && (
        <>
          <sup
            className="font-extrabold"
            aria-hidden="true"
          >
            {isZMove ? 'Z' : 'D'}
          </sup>
          <span className="sr-only">
            {isZMove ? '(Z Move)' : '(Dynamax Move)'}
          </span>
        </>
      )}
    </span>
  );
}
