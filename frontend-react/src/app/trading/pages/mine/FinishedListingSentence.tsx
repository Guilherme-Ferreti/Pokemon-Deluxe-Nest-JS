import { formatMoney } from '@/shared/lib/utils';
import { describeOffered } from '../../lib/offer';
import type { FinishedListing } from '../../types/trade';

type FinishedListingSentenceProps = {
  listing: FinishedListing;
};

export function FinishedListingSentence({
  listing,
}: FinishedListingSentenceProps) {
  return listing.status === 'traded' ? (
    <>
      You traded <strong>{listing.pokemon.name}</strong> to{' '}
      {listing.tradedTo ?? 'another player'}{' '}
      {listing.offered ? <>for {describeOffered(listing.offered)}</> : null}
    </>
  ) : listing.status === 'expired' ? (
    <>
      Your <strong>{listing.pokemon.name}</strong> listing expired; the{' '}
      {formatMoney(listing.fee)} fee was refunded
    </>
  ) : (
    <>
      You cancelled your <strong>{listing.pokemon.name}</strong> listing
    </>
  );
}
