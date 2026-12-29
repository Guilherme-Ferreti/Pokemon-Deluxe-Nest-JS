import { useRef } from 'react';

/**
 * Radix only gives the focus back to its own trigger. Dialogs opened by
 * anything else would leave it on the page body.
 */
export function useFocusReturn() {
  const opener = useRef<Element>(null);

  return {
    onOpenAutoFocus: () => {
      opener.current = document.activeElement;
    },
    onCloseAutoFocus: (event: Event) => {
      event.preventDefault();

      if (opener.current instanceof HTMLElement) opener.current.focus();
    },
  };
}
