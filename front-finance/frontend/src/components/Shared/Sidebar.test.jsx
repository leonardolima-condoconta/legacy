import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Sidebar from './Sidebar';

describe('Sidebar', () => {
  it('renders the brand name', () => {
    render(<Sidebar activePage="comite" />);
    expect(screen.getByText('CondoSuite')).toBeInTheDocument();
  });

  it('renders the Comitê de Crédito link', () => {
    render(<Sidebar activePage="comite" />);
    expect(screen.getByText('Comitê de Crédito')).toBeInTheDocument();
  });

  it('renders the Base de Financiamentos link', () => {
    render(<Sidebar activePage="base" />);
    expect(screen.getByText('Base de Financiamentos')).toBeInTheDocument();
  });

  it('applies active class to the comite link when activePage is comite', () => {
    render(<Sidebar activePage="comite" />);
    const link = screen.getByText('Comitê de Crédito').closest('a');
    expect(link).toHaveClass('active');
  });

  it('does not apply active class to base link when activePage is comite', () => {
    render(<Sidebar activePage="comite" />);
    const link = screen.getByText('Base de Financiamentos').closest('a');
    expect(link).not.toHaveClass('active');
  });

  it('applies active class to the base link when activePage is base', () => {
    render(<Sidebar activePage="base" />);
    const link = screen.getByText('Base de Financiamentos').closest('a');
    expect(link).toHaveClass('active');
  });

  it('renders the Recolher footer button', () => {
    render(<Sidebar activePage="comite" />);
    expect(screen.getByText('Recolher')).toBeInTheDocument();
  });

  it('renders section headers for Documentos and Crédito', () => {
    render(<Sidebar activePage="comite" />);
    expect(screen.getByText('Documentos')).toBeInTheDocument();
    expect(screen.getByText('Crédito')).toBeInTheDocument();
  });
});
