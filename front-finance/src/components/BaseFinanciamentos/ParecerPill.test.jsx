import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import ParecerPill from './ParecerPill';

describe('ParecerPill', () => {
  it('renders the parecer text', () => {
    render(<ParecerPill parecer="Aprovado" />);
    expect(screen.getByText('Aprovado')).toBeInTheDocument();
  });

  it('renders em-dash when parecer is empty', () => {
    render(<ParecerPill parecer="" />);
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('renders em-dash when parecer is null', () => {
    render(<ParecerPill parecer={null} />);
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('applies green color for Aprovado', () => {
    const { container } = render(<ParecerPill parecer="Aprovado" />);
    expect(container.firstChild).toHaveStyle({ color: 'var(--green)' });
  });

  it('applies red color for Reprovado', () => {
    const { container } = render(<ParecerPill parecer="Reprovado" />);
    expect(container.firstChild).toHaveStyle({ color: 'var(--red)' });
  });

  it('applies amber color for parcial statuses', () => {
    const { container } = render(<ParecerPill parecer="Parcialmente Aprovado" />);
    expect(container.firstChild).toHaveStyle({ color: 'var(--amber)' });
  });

  it('applies blue color for Simulação', () => {
    const { container } = render(<ParecerPill parecer="Simulação" />);
    expect(container.firstChild).toHaveStyle({ color: '#2563eb' });
  });

  it('applies blue color for simulacao (no accent)', () => {
    const { container } = render(<ParecerPill parecer="simulacao" />);
    expect(container.firstChild).toHaveStyle({ color: '#2563eb' });
  });

  it('applies gray color for Cancelado', () => {
    const { container } = render(<ParecerPill parecer="Cancelado" />);
    expect(container.firstChild).toHaveStyle({ color: '#6b7280' });
  });

  it('applies gray color for unknown parecer', () => {
    const { container } = render(<ParecerPill parecer="Desconhecido" />);
    expect(container.firstChild).toHaveStyle({ color: '#6b7280' });
  });

  it('renders a Dot inside the pill', () => {
    const { container } = render(<ParecerPill parecer="Aprovado" />);
    expect(container.querySelector('span > span')).toBeInTheDocument();
  });
});
