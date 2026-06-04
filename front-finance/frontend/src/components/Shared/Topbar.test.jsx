import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Topbar from './Topbar';

describe('Topbar', () => {
  it('renders the topbar container', () => {
    const { container } = render(<Topbar />);
    expect(container.querySelector('.topbar')).toBeInTheDocument();
  });

  it('renders the user avatar initials', () => {
    render(<Topbar />);
    expect(screen.getByText('LD')).toBeInTheDocument();
  });

  it('renders the user name', () => {
    render(<Topbar />);
    expect(screen.getByText('Lima')).toBeInTheDocument();
  });

  it('renders the user chip', () => {
    const { container } = render(<Topbar />);
    expect(container.querySelector('.user-chip')).toBeInTheDocument();
  });
});
