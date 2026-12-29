type AboutListing = {
  id: string;
  listingId: string;
  pokemonName: string;
  createdAt: string;
  isRead: boolean;
};

export type OfferNotification = AboutListing & {
  kind:
    'offer-received' | 'offer-accepted' | 'offer-declined' | 'offer-returned';
  playerUsername: string;
};

export type ExpiredListingNotification = AboutListing & {
  kind: 'listing-expired';
  refund: number;
};

export type AppNotification = OfferNotification | ExpiredListingNotification;

export type LatestNotifications = {
  notifications: AppNotification[];
  unreadCount: number;
};
