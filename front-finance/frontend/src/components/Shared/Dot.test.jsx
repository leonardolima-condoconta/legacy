import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Dot from './Dot';

describe('Dot', () => {
  it('renders a span element', () => {
    const { container } = render(<Dot color="green" />);
    expect(container.querySelector('span')).toBeTruthy();
  });

  it('applies green background for color=green', () => {
    const { container } = render(<Dot color="green" />);
    expect(container.firstChild).toHaveStyle({ background: '#16a34a' });
  });

  it('applies red background for color=red', () => {
    const { container } = render(<Dot color="red" />);
    expect(container.firstChild).toHaveStyle({ background: '#dc2626' });
  });

  it('applies amber background for color=amber', () => {
    const { container } = render(<Dot color="amber" />);
    expect(container.firstChild).toHaveStyle({ background: '#d97706' });
  });

  it('applies purple background for color=purple', () => {
    const { container } = render(<Dot color="purple" />);
    expect(container.firstChild).toHaveStyle({ background: '#7c3aed' });
  });

  it('falls back to gray for unknown color', () => {
    const { container } = render(<Dot color="unknown" />);
    expect(container.firstChild).toHaveStyle({ background: '#9ca3af' });
  });

  it('renders as a circle using the given size', () => {
    const { container } = render(<Dot color="blue" size={12} />);
    expect(container.firstChild).toHaveStyle({ width: '12px', height: '12px' });
  });

  it('uses size=10 by default', () => {
    const { container } = render(<Dot color="gray" />);
    expect(container.firstChild).toHaveStyle({ width: '10px', height: '10px' });
  });

  it('sets tooltip via title attribute', () => {
    render(<Dot color="green" tooltip="Online" />);
    expect(screen.getByTitle('Online')).toBeInTheDocument();
  });
});
