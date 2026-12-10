import { useCallback, useEffect, useState } from "react";

/**
 * Runs an async `loader` and returns { data, error, loading, reload }.
 * Wrap the loader in useCallback: it runs again whenever the loader changes
 * (e.g. a new farm id or filter) or when `reload()` is called.
 */
export function useAsync(loader) {
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState({ loader: null, reloadCount: -1, data: null, error: null });

  useEffect(() => {
    let ignore = false; // ignore results from an outdated request
    loader()
      .then((data) => ({ data, error: null }))
      .catch((error) => ({ data: null, error: error.message }))
      .then((outcome) => {
        if (!ignore) setResult({ loader, reloadCount, ...outcome });
      });
    return () => {
      ignore = true;
    };
  }, [loader, reloadCount]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  // Still loading while the stored result belongs to an older request.
  const loading = result.loader !== loader || result.reloadCount !== reloadCount;

  return { data: result.data, error: result.error, loading, reload };
}
