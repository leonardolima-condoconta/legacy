import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Toast from './Toast';

describe('Toast', () => {
  it('renders the message text', () => {
    render(<Toast type="success" msg="Saved!" start={Date.now()} onClose={() => {}} />);
    expect(screen.getByText('Saved!')).toBeInTheDocument();
  });

  it('shows "Sucesso" heading for success type', () => {
    render(<Toast type="success" msg="ok" start={Date.now()} onClose={() => {}} />);
    expect(screen.getByText('Sucesso')).toBeInTheDocument();
  });

  it('shows "Erro" heading for error type', () => {
    render(<Toast type="error" msg="fail" start={Date.now()} onClose={() => {}} />);
    expect(screen.getByText('Erro')).toBeInTheDocument();
  });

  it('shows ✕ icon for error type', () => {
    render(<Toast type="error" msg="fail" start={Date.now()} onClose={() => {}} />);
    expect(screen.getByText('✕')).toBeInTheDocument();
  });

  it('shows ✓ icon for success type', () => {
    render(<Toast type="success" msg="ok" start={Date.now()} onClose={() => {}} />);
    expect(screen.getByText('✓')).toBeInTheDocument();
  });

  it('calls onClose when × button is clicked', () => {
    const onClose = vi.fn();
    render(<Toast type="success" msg="ok" start={Date.now()} onClose={onClose} />);
    fireEvent.click(screen.getByText('×'));
    expect(onClose).toHaveBeenCalled();
  });

  it('calls onClose after 10 seconds via interval', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(<Toast type="success" msg="ok" start={Date.now()} onClose={onClose} />);
    act(() => vi.advanceTimersByTime(10100));
    expect(onClose).toHaveBeenCalled();
    vi.useRealTimers();
  });
});
