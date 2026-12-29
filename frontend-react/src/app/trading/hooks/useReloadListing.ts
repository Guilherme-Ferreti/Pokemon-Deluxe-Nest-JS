import { createRequiredContext } from '@/shared/lib/required-context';

export const [ReloadListingContext, useReloadListing] = createRequiredContext<
  () => Promise<void>
>('The listing is loaded by its page.');
