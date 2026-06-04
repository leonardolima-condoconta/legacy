// Form validation and document-number validators

export function isValidCNPJ(cnpj) {
  const digits = cnpj.replace(/\D/g, '');
  if (digits.length !== 14) return false;
  if (/^(\d)\1+$/.test(digits)) return false; // all-same digits

  const calc = (d, n) => {
    let sum = 0;
    for (let i = 0; i < n; i++) sum += parseInt(d[i]) * (n + 1 - i);
    const rem = (sum * 10) % 11;
    return rem === 10 || rem === 11 ? 0 : rem;
  };

  return calc(digits, 12) === parseInt(digits[12]) && calc(digits, 13) === parseInt(digits[13]);
}

export function isValidCPF(cpf) {
  const digits = cpf.replace(/\D/g, '');
  if (digits.length !== 11) return false;
  if (/^(\d)\1+$/.test(digits)) return false;

  const calcDigit = (d, len) => {
    let sum = 0;
    for (let i = 0; i < len; i++) sum += parseInt(d[i]) * (len + 1 - i);
    const rem = (sum * 10) % 11;
    return rem >= 10 ? 0 : rem;
  };

  return (
    calcDigit(digits, 9) === parseInt(digits[9]) && calcDigit(digits, 10) === parseInt(digits[10])
  );
}

export function validateComiteForm(data) {
  const errors = {};

  if (!data.nomeCondominio?.trim()) {
    errors.nomeCondominio = 'Nome do condomínio é obrigatório';
  }

  const cnpjDigits = (data.cnpj || '').replace(/\D/g, '');
  if (!cnpjDigits) {
    errors.cnpj = 'CNPJ é obrigatório';
  } else if (!isValidCNPJ(data.cnpj)) {
    errors.cnpj = 'CNPJ inválido';
  }

  if (!data.sindico?.trim()) {
    errors.sindico = 'Nome do síndico é obrigatório';
  }

  const cpfDigits = (data.cpfSindico || '').replace(/\D/g, '');
  if (!cpfDigits) {
    errors.cpfSindico = 'CPF do síndico é obrigatório';
  } else if (!isValidCPF(data.cpfSindico)) {
    errors.cpfSindico = 'CPF inválido';
  }

  if (!data.uf) {
    errors.uf = 'Estado é obrigatório';
  }

  if (!data.valorSolicitado || data.valorSolicitado <= 0) {
    errors.valorSolicitado = 'Valor solicitado deve ser maior que zero';
  }

  if (!data.valorAprovado || data.valorAprovado <= 0) {
    errors.valorAprovado = 'Valor aprovado deve ser maior que zero';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}
