import { describeOffered } from '../../lib/offer';
import type { FinishedOffer, ListingStatus } from '../../types/trade';

type FinishedOfferSentenceProps = {
  offer: FinishedOffer;
};

export function FinishedOfferSentence({ offer }: FinishedOfferSentenceProps) {
  function getDeclinedText() {
    const { sellerName, listingStatus } = offer;

    const texts: Record<ListingStatus, { before: string; after: string }> = {
      open: { before: `${sellerName} declined your offer for`, after: '' },
      traded: { before: `${sellerName} traded`, after: ' for another offer' },
      cancelled: { before: `${sellerName} cancelled the`, after: ' listing' },
      expired: { before: 'The', after: ' listing expired' },
    };

    return texts[listingStatus];
  }

  const declinedText = getDeclinedText();

  return offer.status === 'accepted' ? (
    <>
      {offer.sellerName} accepted your offer: you got{' '}
      <strong>{offer.pokemon.name}</strong> for {describeOffered(offer.offered)}
    </>
  ) : offer.status === 'withdrawn' ? (
    <>
      You withdrew your offer for <strong>{offer.pokemon.name}</strong>
    </>
  ) : (
    <>
      {declinedText.before} <strong>{offer.pokemon.name}</strong>
      {declinedText.after}; your Pokémon and items came back
    </>
  );
}
