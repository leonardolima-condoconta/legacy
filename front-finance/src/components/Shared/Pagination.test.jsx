import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Pagination from './Pagination';

const baseProps = {
  page: 0,
  totalPages: 5,
  itemCount: 50,
  pageSize: 10,
  onFirst: vi.fn(),
  onPrev: vi.fn(),
  onNext: vi.fn(),
  onLast: vi.fn(),
  onPage: vi.fn(),
};

describe('Pagination', () => {
  it('renders nothing when totalPages <= 1', () => {
    const { container } = render(<Pagination {...baseProps} totalPages={1} />);
    expect(container.firstChild).toBeNull();
  });

  it('shows item range label', () => {
    render(<Pagination {...baseProps} />);
    expect(screen.getByText(/Mostrando 1–10 de 50/)).toBeInTheDocument();
  });

  it('updates range label for non-first page', () => {
    render(<Pagination {...baseProps} page={2} />);
    expect(screen.getByText(/Mostrando 21–30 de 50/)).toBeInTheDocument();
  });

  it('disables first and prev buttons on page 0', () => {
    render(<Pagination {...baseProps} page={0} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons[0]).toBeDisabled(); // «
    expect(buttons[1]).toBeDisabled(); // ‹
  });

  it('disables next and last buttons on last page', () => {
    render(<Pagination {...baseProps} page={4} />);
    const buttons = screen.getAllByRole('button');
    const last = buttons.length - 1;
    expect(buttons[last]).toBeDisabled(); // »
    expect(buttons[last - 1]).toBeDisabled(); // ›
  });

  it('calls onNext when › clicked', () => {
    const onNext = vi.fn();
    render(<Pagination {...baseProps} onNext={onNext} />);
    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[buttons.length - 2]); // ›
    expect(onNext).toHaveBeenCalled();
  });

  it('calls onFirst when « clicked', () => {
    const onFirst = vi.fn();
    render(<Pagination {...baseProps} page={3} onFirst={onFirst} />);
    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[0]); // «
    expect(onFirst).toHaveBeenCalled();
  });

  it('calls onPage with the correct page index when a page button clicked', () => {
    const onPage = vi.fn();
    render(<Pagination {...baseProps} onPage={onPage} />);
    fireEvent.click(screen.getByText('3')); // page index 2
    expect(onPage).toHaveBeenCalledWith(2);
  });

  it('highlights the current page button', () => {
    render(<Pagination {...baseProps} page={1} />);
    const btn = screen.getByText('2');
    expect(btn).toHaveStyle({ fontWeight: '600' });
  });

  describe('page windowing when totalPages > 7', () => {
    const bigProps = { ...baseProps, totalPages: 10, itemCount: 100, pageSize: 10 };

    it('shows pages 1–7 when near the start (page < 3)', () => {
      render(<Pagination {...bigProps} page={1} />);
      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('7')).toBeInTheDocument();
      expect(screen.queryByText('8')).not.toBeInTheDocument();
    });

    it('shows last 7 pages when near the end (page > totalPages - 4)', () => {
      render(<Pagination {...bigProps} page={8} />);
      expect(screen.getByText('4')).toBeInTheDocument();
      expect(screen.getByText('10')).toBeInTheDocument();
      expect(screen.queryByText('3')).not.toBeInTheDocument();
    });

    it('centers the window around the current page (middle case)', () => {
      // page=5 → window starts at page-3=2, shows pages 3–9
      render(<Pagination {...bigProps} page={5} />);
      expect(screen.getByText('3')).toBeInTheDocument();
      expect(screen.getByText('9')).toBeInTheDocument();
      expect(screen.queryByText('2')).not.toBeInTheDocument();
      expect(screen.queryByText('10')).not.toBeInTheDocument();
    });
  });
});
