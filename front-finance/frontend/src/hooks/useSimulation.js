import { useEffect, useRef, useState } from 'react';
import { runSimulation } from '../services/api/simulation';

export function useSimulation(formState) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      const input = {
        valor_solicitado: Number(formState.valorAprovado) || Number(formState.valorSolicitado) || 0,
        inadimplencia: Number(formState.inad3m) || 0,
        receita_media: Number(formState.rt1) || 0,
        despesa_media: Number(formState.dp1) || 0,
        serasa_score: Number(formState.serasaCnpj) > 0 ? 300 : 700,
        prazo: Number(formState.prazo) || 24,
      };

      if (!input.valor_solicitado || !input.receita_media) {
        setResult(null);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const r = await runSimulation(input);
        setResult(r);
      } catch (e) {
        console.error(e);
        setError(e);
        setResult(null);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timerRef.current);
  }, [formState]);

  return { result, loading, error };
}
