import { useState, useEffect } from 'react';
import { useDatabase } from './useDatabase';
import {
  execToRows,
  queryConditions,
  queryInfoMap,
  querySindicoMap,
} from '../services/database/queries';

export function useFinancings() {
  const { db, loading: dbLoading, error: dbError } = useDatabase();
  const [rows, setRows] = useState([]);
  const [condMap, setCondMap] = useState({});
  const [infoMap, setInfoMap] = useState({});
  const [sindMap, setSindMap] = useState({});
  const [queryLoading, setQueryLoading] = useState(true);

  useEffect(() => {
    if (!db) return;
    let mounted = true;
    try {
      const finRows = execToRows(db.exec('SELECT * FROM financiamento ORDER BY id DESC'));
      const cm = queryConditions(db);
      const im = queryInfoMap(db);
      const sm = querySindicoMap(db);
      if (mounted) {
        setRows(finRows);
        setCondMap(cm);
        setInfoMap(im);
        setSindMap(sm);
        setQueryLoading(false);
      }
    } catch (e) {
      console.error('useFinancings query error:', e);
      if (mounted) setQueryLoading(false);
    }
    return () => {
      mounted = false;
    };
  }, [db]);

  return { rows, condMap, infoMap, sindMap, loading: dbLoading || queryLoading, error: dbError };
}
