import z from 'zod';
import { NotificationKind } from '../../../../common/types/notification-kind.enum.js';

const aboutListing = { listingId: z.string(), pokemonName: z.string() };

const dataSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.enum(NotificationKind).exclude(['ListingExpired']),
    ...aboutListing,
    playerUsername: z.string(),
  }),
  z.object({
    kind: z.literal(NotificationKind.ListingExpired),
    ...aboutListing,
    refund: z.number(),
  }),
]);

export const listNotificationsResponseSchema = z.object({
  notifications: z.array(
    z
      .object({
        id: z.string(),
        data: dataSchema,
        readAt: z.date().nullable(),
        createdAt: z.date(),
      })
      .transform(({ data, readAt, ...rest }) => ({
        ...rest,
        ...data,
        isRead: readAt !== null,
      })),
  ),
  unreadCount: z.number(),
});
