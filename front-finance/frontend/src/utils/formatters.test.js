import { describe, it, expect } from 'vitest';
import {
  fmtBRL,
  fmtPct,
  fmtPct4,
  fmtDate,
  parseNum,
  parseNumBR,
  maskCNPJ,
  maskCPF,
  hasValue,
  complianceColor,
  rgColor,
  saldoColor,
  inadColor,
} from './formatters';

describe('fmtBRL', () => {
  it('formats positive number as BRL currency', () => {
    expect(fmtBRL(1000)).toMatch(/1\.000/);
  });
  it('returns em-dash for null', () => expect(fmtBRL(null)).toBe('—'));
  it('returns em-dash for undefined', () => expect(fmtBRL(undefined)).toBe('—'));
  it('returns em-dash for Infinity', () => expect(fmtBRL(Infinity)).toBe('—'));
  it('formats zero', () => expect(fmtBRL(0)).toMatch(/0,00/));
  it('formats negative number with minus sign', () => {
    const result = fmtBRL(-1000);
    expect(result).toMatch(/1\.000/);
    expect(result).toMatch(/-/);
  });
});

describe('fmtPct', () => {
  it('formats 0.05 as 5%', () => expect(fmtPct(0.05)).toMatch(/5,00%/));
  it('returns em-dash for null', () => expect(fmtPct(null)).toBe('—'));
  it('returns em-dash for empty string', () => expect(fmtPct('')).toBe('—'));
  it('returns em-dash for dash string', () => expect(fmtPct('-')).toBe('—'));
  it('returns em-dash for Infinity', () => expect(fmtPct(Infinity)).toBe('—'));
  it('passes through string values', () => expect(fmtPct('Nada Consta')).toBe('Nada Consta'));
  it('respects dig parameter', () => expect(fmtPct(0.1, 4)).toMatch(/10,0000%/));
  it('formats negative percentage', () => expect(fmtPct(-0.05)).toMatch(/-5,00%/));
});

describe('fmtPct4', () => {
  it('formats with 4 decimal places', () => expect(fmtPct4(0.016)).toMatch(/1,6000%/));
  it('returns em-dash for null', () => expect(fmtPct4(null)).toBe('—'));
});

describe('fmtDate', () => {
  it('returns em-dash for null', () => expect(fmtDate(null)).toBe('—'));
  it('returns em-dash for empty string', () => expect(fmtDate('')).toBe('—'));
  it('converts ISO date string to pt-BR format', () => {
    expect(fmtDate('2024-03-15')).toBe('15/03/2024');
  });
  it('handles ISO datetime strings', () => {
    expect(fmtDate('2024-03-15T10:00:00')).toBe('15/03/2024');
  });
  it('passes through unknown formats', () => {
    expect(fmtDate('random text')).toBe('random text');
  });
  it('formats a Date instance as pt-BR locale string', () => {
    const d = new Date(2024, 2, 15); // March 15, 2024 local time
    expect(fmtDate(d)).toBe('15/03/2024');
  });
});

describe('parseNum', () => {
  it('returns 0 for empty string', () => expect(parseNum('')).toBe(0));
  it('returns 0 for null', () => expect(parseNum(null)).toBe(0));
  it('returns 0 for undefined', () => expect(parseNum(undefined)).toBe(0));
  it('returns number unchanged', () => expect(parseNum(42.5)).toBe(42.5));
  it('parses Brazilian decimal format', () => expect(parseNum('1.234,56')).toBe(1234.56));
  it('parses plain decimal', () => expect(parseNum('1234.56')).toBe(1234.56));
  it('returns 0 for non-numeric string', () => expect(parseNum('abc')).toBe(0));
});

describe('parseNumBR', () => {
  it('returns null for null', () => expect(parseNumBR(null)).toBeNull());
  it('returns null for dash', () => expect(parseNumBR('-')).toBeNull());
  it('returns null for Nada Consta', () => expect(parseNumBR('Nada Consta')).toBeNull());
  it('returns null for NULL sentinel string', () => expect(parseNumBR('NULL')).toBeNull());
  it('returns null for empty string', () => expect(parseNumBR('')).toBeNull());
  it('returns number unchanged', () => expect(parseNumBR(100)).toBe(100));
  it('returns zero unchanged', () => expect(parseNumBR(0)).toBe(0));
  it('returns negative number unchanged', () => expect(parseNumBR(-1000)).toBe(-1000));
  it('parses Brazilian thousands+decimal', () => expect(parseNumBR('1.234,56')).toBe(1234.56));
  it('parses comma-only decimal', () => expect(parseNumBR('1234,56')).toBe(1234.56));
  it('parses negative Brazilian format', () => expect(parseNumBR('-1.234,56')).toBe(-1234.56));
});

describe('maskCNPJ', () => {
  it('formats 14-digit string', () => {
    expect(maskCNPJ('12345678000195')).toBe('12.345.678/0001-95');
  });
  it('re-formats already masked CNPJ', () => {
    expect(maskCNPJ('12.345.678/0001-95')).toBe('12.345.678/0001-95');
  });
  it('handles empty string', () => expect(maskCNPJ('')).toBe(''));
  it('handles null input', () => expect(maskCNPJ(null)).toBe(''));
  it('truncates to 14 digits', () => {
    expect(maskCNPJ('123456780001951234')).toBe('12.345.678/0001-95');
  });
});

describe('maskCPF', () => {
  it('formats 11-digit string', () => {
    expect(maskCPF('12345678901')).toBe('123.456.789-01');
  });
  it('handles empty string', () => expect(maskCPF('')).toBe(''));
  it('handles null input', () => expect(maskCPF(null)).toBe(''));
  it('truncates to 11 digits', () => {
    expect(maskCPF('12345678901234')).toBe('123.456.789-01');
  });
});

describe('hasValue', () => {
  it('returns false for null', () => expect(hasValue(null)).toBe(false));
  it('returns false for empty string', () => expect(hasValue('')).toBe(false));
  it('returns false for dash', () => expect(hasValue('-')).toBe(false));
  it('returns false for Nada Consta', () => expect(hasValue('Nada Consta')).toBe(false));
  it('returns false for zero', () => expect(hasValue(0)).toBe(false));
  it('returns true for positive number', () => expect(hasValue(1000)).toBe(true));
  it('returns true for positive BR string', () => expect(hasValue('1.234,56')).toBe(true));
});

describe('complianceColor', () => {
  it('returns red when value is positive', () => expect(complianceColor(500)).toBe('red'));
  it('returns green when value is null', () => expect(complianceColor(null)).toBe('green'));
  it('returns green for Nada Consta', () => expect(complianceColor('Nada Consta')).toBe('green'));
  it('returns green for dash', () => expect(complianceColor('-')).toBe('green'));
});

describe('rgColor', () => {
  it('returns gray for falsy value', () => expect(rgColor(null)).toBe('gray'));
  it('returns green for S', () => expect(rgColor('S')).toBe('green'));
  it('returns red for N', () => expect(rgColor('N')).toBe('red'));
  it('is case-insensitive', () => expect(rgColor('s')).toBe('green'));
});

describe('saldoColor', () => {
  it('returns gray for null', () => expect(saldoColor(null)).toBe('gray'));
  it('returns green for positive balance', () => expect(saldoColor(5000)).toBe('green'));
  it('returns green for zero balance', () => expect(saldoColor(0)).toBe('green'));
  it('returns red for negative balance', () => expect(saldoColor(-100)).toBe('red'));
});

describe('inadColor', () => {
  it('returns gray for null', () => expect(inadColor(null)).toBe('gray'));
  it('returns green for low pct (< 5)', () => expect(inadColor(3)).toBe('green'));
  it('returns amber for exactly 5 (boundary)', () => expect(inadColor(5)).toBe('amber'));
  it('returns amber for medium pct (5–10)', () => expect(inadColor(7)).toBe('amber'));
  it('returns amber for exactly 10', () => expect(inadColor(10)).toBe('amber'));
  it('returns red for high pct (> 10)', () => expect(inadColor(15)).toBe('red'));
});
