import { useEffect, useState, useCallback } from 'react';
import { initDB, persistDB } from '../services/database/store';

export function useDatabase() {
  const [db, setDb] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    initDB()
      .then(database => {
        if (mounted) {
          setDb(database);
          setLoading(false);
        }
      })
      .catch(err => {
        if (mounted) {
          setError(err);
          setLoading(false);
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  const saveDatabase = useCallback(
    async database => {
      const target = database || db;
      if (!target) return;
      await persistDB(target);
    },
    [db]
  );

  return { db, loading, error, saveDatabase };
}
