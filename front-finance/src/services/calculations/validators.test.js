import { describe, it, expect } from 'vitest';
import { isValidCNPJ, isValidCPF, validateComiteForm } from './validators';

describe('isValidCNPJ', () => {
  it('accepts a known-valid CNPJ', () => {
    expect(isValidCNPJ('11.222.333/0001-40')).toBe(true);
  });
  it('rejects all-same-digit CNPJs', () => {
    expect(isValidCNPJ('11.111.111/1111-11')).toBe(false);
  });
  it('rejects wrong length', () => {
    expect(isValidCNPJ('123')).toBe(false);
  });
  it('rejects CNPJ with bad check digits', () => {
    expect(isValidCNPJ('11.222.333/0001-99')).toBe(false);
  });
  it('accepts unmasked 14-digit string', () => {
    expect(isValidCNPJ('11222333000140')).toBe(true);
  });
  it('accepts CNPJ whose first check digit is 0 (rem===10 branch)', () => {
    // digits[11]=6 → sum=12, (12*10)%11=10 → check1=0; sum2=18, (18*10)%11=4 → check2=4
    expect(isValidCNPJ('00000000000604')).toBe(true);
  });
});

describe('isValidCPF', () => {
  it('accepts a known-valid CPF', () => {
    expect(isValidCPF('529.982.247-25')).toBe(true);
  });
  it('rejects all-same-digit CPFs', () => {
    expect(isValidCPF('111.111.111-11')).toBe(false);
  });
  it('rejects wrong length', () => {
    expect(isValidCPF('123')).toBe(false);
  });
  it('rejects CPF with bad check digits', () => {
    expect(isValidCPF('529.982.247-00')).toBe(false);
  });
  it('accepts unmasked 11-digit string', () => {
    expect(isValidCPF('52998224725')).toBe(true);
  });
  it('accepts CPF whose first check digit is 0 (rem>=10 branch)', () => {
    // digits[8]=6 → sum=12, (12*10)%11=10 → check1=0; sum2=18, (18*10)%11=4 → check2=4
    expect(isValidCPF('00000000604')).toBe(true);
  });
});

describe('validateComiteForm', () => {
  const valid = {
    nomeCondominio: 'Condo Teste',
    cnpj: '11.222.333/0001-40',
    sindico: 'João Silva',
    cpfSindico: '529.982.247-25',
    uf: 'SP',
    valorSolicitado: 100000,
    valorAprovado: 80000,
  };

  it('returns isValid=true for a complete valid form', () => {
    expect(validateComiteForm(valid).isValid).toBe(true);
  });

  it('requires nomeCondominio', () => {
    const { errors } = validateComiteForm({ ...valid, nomeCondominio: '' });
    expect(errors.nomeCondominio).toBeTruthy();
  });

  it('requires cnpj', () => {
    const { errors } = validateComiteForm({ ...valid, cnpj: '' });
    expect(errors.cnpj).toBeTruthy();
  });

  it('rejects invalid cnpj', () => {
    const { errors } = validateComiteForm({ ...valid, cnpj: '11.222.333/0001-99' });
    expect(errors.cnpj).toBeTruthy();
  });

  it('requires sindico', () => {
    const { errors } = validateComiteForm({ ...valid, sindico: '   ' });
    expect(errors.sindico).toBeTruthy();
  });

  it('requires cpfSindico', () => {
    const { errors } = validateComiteForm({ ...valid, cpfSindico: '' });
    expect(errors.cpfSindico).toBeTruthy();
  });

  it('rejects invalid cpf', () => {
    const { errors } = validateComiteForm({ ...valid, cpfSindico: '000.000.000-00' });
    expect(errors.cpfSindico).toBeTruthy();
  });

  it('requires uf', () => {
    const { errors } = validateComiteForm({ ...valid, uf: '' });
    expect(errors.uf).toBeTruthy();
  });

  it('requires valorSolicitado > 0', () => {
    const { errors } = validateComiteForm({ ...valid, valorSolicitado: 0 });
    expect(errors.valorSolicitado).toBeTruthy();
  });

  it('rejects negative valorSolicitado', () => {
    const { errors } = validateComiteForm({ ...valid, valorSolicitado: -1 });
    expect(errors.valorSolicitado).toBeTruthy();
  });

  it('requires valorAprovado > 0', () => {
    const { errors } = validateComiteForm({ ...valid, valorAprovado: -1 });
    expect(errors.valorAprovado).toBeTruthy();
  });

  it('rejects whitespace-only nomeCondominio', () => {
    const { errors } = validateComiteForm({ ...valid, nomeCondominio: '   ' });
    expect(errors.nomeCondominio).toBeTruthy();
  });

  it('collects multiple errors simultaneously', () => {
    const { isValid, errors } = validateComiteForm({
      ...valid,
      nomeCondominio: '',
      cnpj: '',
      sindico: '',
    });
    expect(isValid).toBe(false);
    expect(Object.keys(errors).length).toBeGreaterThanOrEqual(3);
  });
});
