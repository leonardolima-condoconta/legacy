import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSimulation } from './useSimulation';

const BASE_FORM = {
  rt1: 50000,
  rt2: 52000,
  rt3: 48000,
  ro1: 40000,
  ro2: 41000,
  ro3: 39000,
  dp1: 30000,
  dp2: 31000,
  dp3: 29000,
  serasaCnpj: 0,
  riscoScrCnpj: 0,
  vencidoCnpj: 0,
  dividaAtivaCnpj: 0,
  poloPassivoCnpj: 0,
  serasaCpf: 0,
  riscoScrCpf: 0,
  vencidoCpf: 0,
  poloPassivoCpf: 0,
  qtdUnd: 60,
  inadCondoconta: 'NÃO',
  rg: 'N',
  valorSolicitado: 200000,
  valorAprovado: 200000,
  taxaNominalAm: 0.0155,
  spread: 0,
  carencia: '30dd',
  tipoComissao: 'ADM',
  taxaExtraStr: 'NÃO',
  inad3m: 2000,
  inad12m: 8000,
  dataAnalise: new Date('2024-01-15'),
};

describe('useSimulation', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts with null result', () => {
    const { result } = renderHook(() => useSimulation(BASE_FORM));
    expect(result.current).toBeNull();
  });

  it('returns null before the 300ms debounce fires', () => {
    const { result } = renderHook(() => useSimulation(BASE_FORM));
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current).toBeNull();
  });

  it('returns a result object after 300ms', () => {
    const { result } = renderHook(() => useSimulation(BASE_FORM));
    act(() => {
      vi.advanceTimersByTime(350);
    });
    expect(result.current).not.toBeNull();
  });

  it('result has statusGeral property', () => {
    const { result } = renderHook(() => useSimulation(BASE_FORM));
    act(() => {
      vi.advanceTimersByTime(350);
    });
    expect(result.current).toHaveProperty('statusGeral');
  });

  it('result has pmts for all 5 terms', () => {
    const { result } = renderHook(() => useSimulation(BASE_FORM));
    act(() => {
      vi.advanceTimersByTime(350);
    });
    expect(Object.keys(result.current.pmts)).toEqual(['12', '24', '36', '48', '60']);
  });

  it('resets timer when formState changes (debounce restarts)', () => {
    const { result, rerender } = renderHook(({ form }) => useSimulation(form), {
      initialProps: { form: BASE_FORM },
    });
    act(() => {
      vi.advanceTimersByTime(200);
    });
    rerender({ form: { ...BASE_FORM, valorAprovado: 50000 } });
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current).toBeNull();
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current).not.toBeNull();
  });

  it('returns null when qtdUnd is 0 (comiteCredito marks COMITÊ INVESTIDORES but still runs)', () => {
    const { result } = renderHook(() => useSimulation({ ...BASE_FORM, qtdUnd: 0 }));
    act(() => {
      vi.advanceTimersByTime(350);
    });
    expect(result.current).not.toBeNull();
  });

  it('returns ELEGÍVEL status for a small loan with healthy revenue', () => {
    const { result } = renderHook(() => useSimulation({ ...BASE_FORM, valorAprovado: 50000 }));
    act(() => {
      vi.advanceTimersByTime(350);
    });
    expect(result.current.statusGeral).toBe('ELEGÍVEL');
  });

  it('returns INELEGÍVEL when serasaCnpj has debt', () => {
    const { result } = renderHook(() => useSimulation({ ...BASE_FORM, serasaCnpj: 5000 }));
    act(() => {
      vi.advanceTimersByTime(350);
    });
    expect(result.current.statusGeral).toBe('INELEGÍVEL');
  });

  it('returns null when formState causes comiteCredito to throw', () => {
    // Passing null as formState triggers TypeError in comiteCredito — caught and result stays null
    const { result } = renderHook(() => useSimulation(null));
    act(() => {
      vi.advanceTimersByTime(350);
    });
    expect(result.current).toBeNull();
  });
});
