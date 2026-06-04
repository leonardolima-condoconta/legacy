import { useEffect, useRef, useState } from 'react';
import { comiteCredito } from '../services/calculations/financing';

export function useSimulation(formState) {
  const [result, setResult] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      try {
        const r = comiteCredito({
          rt1: formState.rt1,
          rt2: formState.rt2,
          rt3: formState.rt3,
          ro1: formState.ro1,
          ro2: formState.ro2,
          ro3: formState.ro3,
          dp1: formState.dp1,
          dp2: formState.dp2,
          dp3: formState.dp3,
          serasaCnpj: formState.serasaCnpj,
          riscoScrCnpj: formState.riscoScrCnpj,
          vencidoCnpj: formState.vencidoCnpj,
          dividaAtivaCnpj: formState.dividaAtivaCnpj,
          poloPassivoCnpj: formState.poloPassivoCnpj,
          serasaCpf: formState.serasaCpf,
          riscoScrCpf: formState.riscoScrCpf,
          vencidoCpf: formState.vencidoCpf,
          poloPassivoCpf: formState.poloPassivoCpf,
          qtdUnd: Number(formState.qtdUnd) || 0,
          inadCondoconta: formState.inadCondoconta,
          rg: formState.rg,
          valorSolicitado: formState.valorSolicitado,
          valorAprovado: formState.valorAprovado,
          taxaNominalAm: formState.taxaNominalAm,
          spread: formState.spread,
          carencia: formState.carencia,
          tipoComissao: formState.tipoComissao,
          taxaExtraStr: formState.taxaExtraStr,
          inad3m: formState.inad3m,
          inad12m: formState.inad12m,
          dataContratacao: formState.dataAnalise,
        });
        setResult(r);
      } catch (e) {
        console.error(e);
        setResult(null);
      }
    }, 300);
    return () => clearTimeout(timerRef.current);
  }, [formState]);

  return result;
}
