import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import StatusPill from './StatusPill';

describe('StatusPill', () => {
  it('renders the status text', () => {
    render(<StatusPill status="ELEGÍVEL" />);
    expect(screen.getByText('ELEGÍVEL')).toBeInTheDocument();
  });

  it('applies the s-elegivel CSS class for ELEGÍVEL', () => {
    const { container } = render(<StatusPill status="ELEGÍVEL" />);
    expect(container.firstChild).toHaveClass('s-elegivel');
  });

  it('applies the s-inelegivel CSS class for INELEGÍVEL', () => {
    const { container } = render(<StatusPill status="INELEGÍVEL" />);
    expect(container.firstChild).toHaveClass('s-inelegivel');
  });

  it('applies the s-comite CSS class for COMITÊ INVESTIDORES', () => {
    const { container } = render(<StatusPill status="COMITÊ INVESTIDORES" />);
    expect(container.firstChild).toHaveClass('s-comite');
  });

  it('applies the s-rg CSS class for ELEGÍVEL COM RG', () => {
    const { container } = render(<StatusPill status="ELEGÍVEL COM RG" />);
    expect(container.firstChild).toHaveClass('s-rg');
  });

  it('uses status-pill class when big is false', () => {
    const { container } = render(<StatusPill status="ELEGÍVEL" />);
    expect(container.firstChild).toHaveClass('status-pill');
  });

  it('uses status-badge class when big is true', () => {
    const { container } = render(<StatusPill status="ELEGÍVEL" big />);
    expect(container.firstChild).toHaveClass('status-badge');
  });

  it('applies the s-parcial CSS class for PARCIALMENTE ELEGÍVEL', () => {
    const { container } = render(<StatusPill status="PARCIALMENTE ELEGÍVEL" />);
    expect(container.firstChild).toHaveClass('s-parcial');
  });

  it('applies the s-parcial-rg CSS class for PARCIALMENTE ELEGÍVEL COM RG', () => {
    const { container } = render(<StatusPill status="PARCIALMENTE ELEGÍVEL COM RG" />);
    expect(container.firstChild).toHaveClass('s-parcial-rg');
  });

  it('renders without error for unknown status', () => {
    const { container } = render(<StatusPill status="UNKNOWN" />);
    expect(screen.getByText('UNKNOWN')).toBeInTheDocument();
    expect(container.firstChild).toHaveClass('status-pill');
  });

  it('renders a dot span inside the pill', () => {
    const { container } = render(<StatusPill status="ELEGÍVEL" />);
    expect(container.querySelector('.dot')).toBeInTheDocument();
  });
});
