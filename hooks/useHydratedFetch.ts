import { useEffect } from 'react';

export const useHydratedFetch = (
  hasHydrated: boolean,
  fetch: (force?: boolean) => void | Promise<void>,
) => {
  useEffect(() => {
    if (hasHydrated) fetch();
  }, [hasHydrated, fetch]);
};
