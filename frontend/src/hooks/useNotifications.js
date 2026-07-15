import { useCallback, useEffect, useState } from 'react';
import { notificationsApi } from '@/api/notifications';

/**
 * Fetches today's notifications. Polls every 5 minutes so the badge
 * reflects revisions completed elsewhere in the session.
 */
export function useNotifications() {
  const [data, setData] = useState(null);

  const load = useCallback(async () => {
    try {
      setData(await notificationsApi.get());
    } catch {
      /* silent — bell is non-critical */
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 5 * 60 * 1000);
    return () => clearInterval(id);
  }, [load]);

  return { data, refetch: load };
}
