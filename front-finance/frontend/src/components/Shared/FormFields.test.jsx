import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Field, TextField, MoneyField, PctField, SelectField } from './FormFields';

describe('Field', () => {
  it('renders the label text', () => {
    render(<Field label="Nome">content</Field>);
    expect(screen.getByText('Nome')).toBeInTheDocument();
  });

  it('renders required asterisk when required is true', () => {
    render(
      <Field label="Nome" required>
        content
      </Field>
    );
    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('does not render asterisk when required is false', () => {
    render(<Field label="Nome">content</Field>);
    expect(screen.queryByText('*')).not.toBeInTheDocument();
  });

  it('renders hint text when provided', () => {
    render(
      <Field label="Nome" hint="Max 100 chars">
        content
      </Field>
    );
    expect(screen.getByText('Max 100 chars')).toBeInTheDocument();
  });

  it('applies gridColumn span style when span is provided', () => {
    const { container } = render(
      <Field label="Nome" span={2}>
        content
      </Field>
    );
    expect(container.firstChild).toHaveStyle({ gridColumn: 'span 2' });
  });

  it('renders children', () => {
    render(
      <Field label="Nome">
        <input data-testid="child" />
      </Field>
    );
    expect(screen.getByTestId('child')).toBeInTheDocument();
  });
});

describe('TextField', () => {
  it('renders an input of type text', () => {
    render(<TextField value="hello" onChange={() => {}} />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('shows the provided value', () => {
    render(<TextField value="test" onChange={() => {}} />);
    expect(screen.getByRole('textbox')).toHaveValue('test');
  });

  it('renders empty string when value is null', () => {
    render(<TextField value={null} onChange={() => {}} />);
    expect(screen.getByRole('textbox')).toHaveValue('');
  });

  it('calls onChange with the new string value', () => {
    const onChange = vi.fn();
    render(<TextField value="" onChange={onChange} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'abc' } });
    expect(onChange).toHaveBeenCalledWith('abc');
  });

  it('applies error class when required and value is empty', () => {
    render(<TextField value="" onChange={() => {}} required />);
    expect(screen.getByRole('textbox')).toHaveClass('error');
  });

  it('applies error class when error prop is truthy', () => {
    render(<TextField value="x" onChange={() => {}} error />);
    expect(screen.getByRole('textbox')).toHaveClass('error');
  });

  it('has no error class when value is present and no error', () => {
    render(<TextField value="x" onChange={() => {}} required />);
    expect(screen.getByRole('textbox')).not.toHaveClass('error');
  });

  it('passes through extra props', () => {
    render(<TextField value="" onChange={() => {}} placeholder="Enter name" />);
    expect(screen.getByPlaceholderText('Enter name')).toBeInTheDocument();
  });
});

describe('MoneyField', () => {
  it('renders an input with placeholder 0,00', () => {
    render(<MoneyField value={0} onChange={() => {}} />);
    expect(screen.getByPlaceholderText('0,00')).toBeInTheDocument();
  });

  it('calls onChange with parsed numeric value on change', () => {
    const onChange = vi.fn();
    render(<MoneyField value={0} onChange={onChange} />);
    fireEvent.change(screen.getByPlaceholderText('0,00'), { target: { value: '1234,56' } });
    expect(onChange).toHaveBeenCalledWith(1234.56);
  });

  it('strips negative sign when allowNegative is false', () => {
    const onChange = vi.fn();
    render(<MoneyField value={0} onChange={onChange} allowNegative={false} />);
    fireEvent.change(screen.getByPlaceholderText('0,00'), { target: { value: '-100' } });
    expect(onChange).toHaveBeenCalledWith(100);
  });

  it('formats number on blur', () => {
    render(<MoneyField value={1234.5} onChange={() => {}} />);
    const input = screen.getByPlaceholderText('0,00');
    fireEvent.blur(input);
    expect(input.value).toMatch(/1\.234,5/);
  });

  it('strips formatting on focus', () => {
    render(<MoneyField value={1234.56} onChange={() => {}} />);
    const input = screen.getByPlaceholderText('0,00');
    fireEvent.blur(input);
    fireEvent.focus(input);
    expect(input.value).not.toContain('.');
  });

  it('allows negative sign when allowNegative is true', () => {
    const onChange = vi.fn();
    render(<MoneyField value={0} onChange={onChange} allowNegative />);
    fireEvent.change(screen.getByPlaceholderText('0,00'), { target: { value: '-100' } });
    expect(onChange).toHaveBeenCalledWith(-100);
  });

  it('blur on empty field does not format (early return)', () => {
    render(<MoneyField value={null} onChange={() => {}} />);
    const input = screen.getByPlaceholderText('0,00');
    expect(input.value).toBe('');
    fireEvent.blur(input);
    expect(input.value).toBe('');
  });
});

describe('PctField', () => {
  it('renders an input with placeholder 0,00', () => {
    render(<PctField value={0} onChange={() => {}} />);
    expect(screen.getByPlaceholderText('0,00')).toBeInTheDocument();
  });

  it('calls onChange with value divided by 100', () => {
    const onChange = vi.fn();
    render(<PctField value={0} onChange={onChange} />);
    fireEvent.change(screen.getByPlaceholderText('0,00'), { target: { value: '15,5' } });
    expect(onChange).toHaveBeenCalledWith(expect.closeTo(0.155, 5));
  });
});

describe('SelectField', () => {
  const stringOptions = ['Opção A', 'Opção B', 'Opção C'];
  const objectOptions = [
    { value: 'a', label: 'Alpha' },
    { value: 'b', label: 'Beta' },
  ];

  it('renders a select element', () => {
    render(<SelectField value="" onChange={() => {}} options={stringOptions} />);
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('renders string options', () => {
    render(<SelectField value="" onChange={() => {}} options={stringOptions} />);
    expect(screen.getByRole('option', { name: 'Opção A' })).toBeInTheDocument();
  });

  it('renders object options using label', () => {
    render(<SelectField value="" onChange={() => {}} options={objectOptions} />);
    expect(screen.getByRole('option', { name: 'Alpha' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Beta' })).toBeInTheDocument();
  });

  it('calls onChange with the selected value', () => {
    const onChange = vi.fn();
    render(<SelectField value="" onChange={onChange} options={stringOptions} />);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'Opção B' } });
    expect(onChange).toHaveBeenCalledWith('Opção B');
  });

  it('applies error class when required and value is empty', () => {
    render(<SelectField value="" onChange={() => {}} options={stringOptions} required />);
    expect(screen.getByRole('combobox')).toHaveClass('error');
  });

  it('has no error class when value is selected', () => {
    render(<SelectField value="Opção A" onChange={() => {}} options={stringOptions} required />);
    expect(screen.getByRole('combobox')).not.toHaveClass('error');
  });

  it('shows a disabled placeholder option', () => {
    render(<SelectField value="" onChange={() => {}} options={stringOptions} />);
    const placeholder = screen.getByRole('option', { name: 'Selecione…' });
    expect(placeholder).toBeDisabled();
  });
});
