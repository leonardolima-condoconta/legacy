import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import StatusBlock from './StatusBlock';

describe('StatusBlock', () => {
  it('renders nothing when result is null', () => {
    const { container } = render(<StatusBlock result={null} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders the section title', () => {
    render(
      <StatusBlock
        result={{ statusGeral: 'ELEGÍVEL', comiteInv: false, necRg: false, inelRisco: false }}
      />
    );
    expect(screen.getByText('Status Consolidado')).toBeInTheDocument();
  });

  it('renders the StatusPill with statusGeral', () => {
    render(
      <StatusBlock
        result={{ statusGeral: 'ELEGÍVEL', comiteInv: false, necRg: false, inelRisco: false }}
      />
    );
    expect(screen.getByText('ELEGÍVEL')).toBeInTheDocument();
  });

  it('does not render StatusPill when statusGeral is falsy', () => {
    render(
      <StatusBlock
        result={{ statusGeral: null, comiteInv: false, necRg: false, inelRisco: false }}
      />
    );
    expect(screen.queryByText('ELEGÍVEL')).not.toBeInTheDocument();
  });

  it('shows COMITÊ INVESTIDORES alert when comiteInv is true', () => {
    render(
      <StatusBlock
        result={{
          statusGeral: 'COMITÊ INVESTIDORES',
          comiteInv: true,
          necRg: false,
          inelRisco: false,
        }}
      />
    );
    expect(screen.getByText(/Caso requer análise/)).toBeInTheDocument();
  });

  it('hides COMITÊ INVESTIDORES alert when comiteInv is false', () => {
    render(
      <StatusBlock
        result={{ statusGeral: 'ELEGÍVEL', comiteInv: false, necRg: false, inelRisco: false }}
      />
    );
    expect(screen.queryByText(/Caso requer análise/)).not.toBeInTheDocument();
  });

  it('shows NECESSÁRIO RG alert when necRg is true', () => {
    render(
      <StatusBlock
        result={{ statusGeral: 'ELEGÍVEL COM RG', comiteInv: false, necRg: true, inelRisco: false }}
      />
    );
    expect(screen.getByText('NECESSÁRIO RG')).toBeInTheDocument();
  });

  it('hides NECESSÁRIO RG alert when necRg is false', () => {
    render(
      <StatusBlock
        result={{ statusGeral: 'ELEGÍVEL', comiteInv: false, necRg: false, inelRisco: false }}
      />
    );
    expect(screen.queryByText('NECESSÁRIO RG')).not.toBeInTheDocument();
  });

  it('shows INELEGÍVEL risco alert when inelRisco is true', () => {
    render(
      <StatusBlock
        result={{ statusGeral: 'INELEGÍVEL', comiteInv: false, necRg: false, inelRisco: true }}
      />
    );
    expect(
      screen.getByText('INELEGÍVEL — RISCO TOMADO MAIOR QUE A RECEITA ANUAL')
    ).toBeInTheDocument();
  });

  it('hides INELEGÍVEL risco alert when inelRisco is false', () => {
    render(
      <StatusBlock
        result={{ statusGeral: 'ELEGÍVEL', comiteInv: false, necRg: false, inelRisco: false }}
      />
    );
    expect(
      screen.queryByText('INELEGÍVEL — RISCO TOMADO MAIOR QUE A RECEITA ANUAL')
    ).not.toBeInTheDocument();
  });

  it('can show multiple alerts simultaneously', () => {
    render(
      <StatusBlock
        result={{ statusGeral: 'INELEGÍVEL', comiteInv: true, necRg: true, inelRisco: true }}
      />
    );
    expect(screen.getByText(/Caso requer análise/)).toBeInTheDocument();
    expect(screen.getByText('NECESSÁRIO RG')).toBeInTheDocument();
    expect(
      screen.getByText('INELEGÍVEL — RISCO TOMADO MAIOR QUE A RECEITA ANUAL')
    ).toBeInTheDocument();
  });
});
