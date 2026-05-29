import { describe, expect, it } from 'vitest';
import { render, screen } from '~/mocks/setup';
import { NotebookLayout } from './NotebookLayout';

describe('NotebookLayout', () => {
  it('should render children content', () => {
    render(
      <NotebookLayout>
        <span>Test content</span>
      </NotebookLayout>,
    );

    expect(screen.getByText('Test content')).toBeInTheDocument();
  });

  it('should apply day color to borders when activeDay is set', () => {
    render(
      <NotebookLayout activeDay="monday">
        <span>Content</span>
      </NotebookLayout>,
    );

    const book = screen.getByTestId('homeworks-notebook-book');
    // jsdom normalizes hex colors to rgb()
    expect(book.style.borderTopColor).toBe('rgb(70, 191, 175)');
    expect(book.style.borderBottomColor).toBe('rgb(70, 191, 175)');
  });
});
