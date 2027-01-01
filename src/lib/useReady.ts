import { useSyncExternalStore } from 'react';

const never = () => () => {};

/** False until the page's own code is running. A form sent before then goes the
 *  browser's way: the page reloads, what was typed is lost, and it can end up in the address. */
export const useReady = () => useSyncExternalStore(never, () => true, () => false);
