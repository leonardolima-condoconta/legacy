import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import SimulationTable from './SimulationTable';

const makeResult = (overrides = {}) => ({
  pmts: {
    12: { pmt: 18000, cetAm: 0.016, cetAa: 0.21, totalFinanciado: 216000 },
    24: { pmt: 9500, cetAm: 0.016, cetAa: 0.21, totalFinanciado: 228000 },
    36: { pmt: 6700, cetAm: 0.016, cetAa: 0.21, totalFinanciado: 241200 },
    48: { pmt: 5300, cetAm: 0.016, cetAa: 0.21, totalFinanciado: 254400 },
    60: { pmt: 4500, cetAm: 0.016, cetAa: 0.21, totalFinanciado: 270000 },
  },
  compT: { 12: 0.36, 24: 0.19, 36: 0.13, 48: 0.1, 60: 0.09 },
  compO: { 12: 0.45, 24: 0.24, 36: 0.17, 48: 0.13, 60: 0.11 },
  comiss: { 12: 0.03, 24: 0.03, 36: 0.03, 48: 0.03, 60: 0.03 },
  statusPrazo: {
    12: 'INELEGÍVEL',
    24: 'ELEGÍVEL',
    36: 'ELEGÍVEL',
    48: 'ELEGÍVEL',
    60: 'ELEGÍVEL',
  },
  ...overrides,
});

describe('SimulationTable', () => {
  it('renders nothing when result is null', () => {
    const { container } = render(<SimulationTable result={null} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders the section title', () => {
    render(<SimulationTable result={makeResult()} />);
    expect(screen.getByText('Resultados por Prazo')).toBeInTheDocument();
  });

  it('renders a row for each of the 5 terms', () => {
    render(<SimulationTable result={makeResult()} />);
    expect(screen.getByText('12m')).toBeInTheDocument();
    expect(screen.getByText('24m')).toBeInTheDocument();
    expect(screen.getByText('36m')).toBeInTheDocument();
    expect(screen.getByText('48m')).toBeInTheDocument();
    expect(screen.getByText('60m')).toBeInTheDocument();
  });

  it('renders the table headers', () => {
    render(<SimulationTable result={makeResult()} />);
    expect(screen.getByText('Prazo')).toBeInTheDocument();
    expect(screen.getByText('Prestação (PMT)')).toBeInTheDocument();
    expect(screen.getByText('Total Financiado')).toBeInTheDocument();
  });

  it('applies bad class when compT >= 30%', () => {
    render(<SimulationTable result={makeResult()} />);
    const cells = document.querySelectorAll('td.bad');
    expect(cells.length).toBeGreaterThan(0);
  });

  it('applies good class when compT < 30%', () => {
    render(<SimulationTable result={makeResult()} />);
    const cells = document.querySelectorAll('td.good');
    expect(cells.length).toBeGreaterThan(0);
  });

  it('renders StatusPill for each term with a status', () => {
    render(<SimulationTable result={makeResult()} />);
    expect(screen.getByText('INELEGÍVEL')).toBeInTheDocument();
    const elegivel = screen.getAllByText('ELEGÍVEL');
    expect(elegivel.length).toBe(4);
  });

  it('shows em-dash for CET columns when cetAm > 10', () => {
    const result = makeResult();
    result.pmts[12].cetAm = 11;
    render(<SimulationTable result={result} />);
    const dashes = screen.getAllByText('—');
    expect(dashes.length).toBeGreaterThan(0);
  });

  it('shows em-dash for CET columns when cetAm is null', () => {
    const result = makeResult();
    result.pmts[12].cetAm = null;
    render(<SimulationTable result={result} />);
    const dashes = screen.getAllByText('—');
    expect(dashes.length).toBeGreaterThan(0);
  });

  it('applies bad class to compO cell when compO >= 30%', () => {
    // makeResult has compO[12]=0.45 and compT[12]=0.36 — both should be bad
    render(<SimulationTable result={makeResult()} />);
    const badCells = document.querySelectorAll('td.bad');
    expect(badCells.length).toBeGreaterThanOrEqual(2);
  });

  it('renders no StatusPill when status is falsy', () => {
    const result = makeResult({
      statusPrazo: { 12: null, 24: null, 36: null, 48: null, 60: null },
    });
    render(<SimulationTable result={result} />);
    expect(screen.queryByText('ELEGÍVEL')).not.toBeInTheDocument();
    expect(screen.queryByText('INELEGÍVEL')).not.toBeInTheDocument();
  });

  it('formats pmt as BRL currency', () => {
    render(<SimulationTable result={makeResult()} />);
    expect(screen.getByText(/18\.000/)).toBeInTheDocument();
  });
});
