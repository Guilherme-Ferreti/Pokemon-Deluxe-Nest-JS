import z from 'zod';

export const countUnreadResponseSchema = z.object({ unreadCount: z.number() });
