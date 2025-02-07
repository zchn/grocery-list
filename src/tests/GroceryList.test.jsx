import { render, screen, fireEvent, act } from '@testing-library/react';
import { BrowserRouter, useNavigate } from 'react-router-dom';
import { vi } from 'vitest';
import GroceryList from '../components/GroceryList';
import { onValue, push, remove, update } from 'firebase/database';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useParams: () => ({ listId: 'test-id' }),
    useNavigate: vi.fn(() => vi.fn()),
  };
});

describe('GroceryList', () => {
  beforeEach(() => {
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn(() => Promise.resolve()),
      },
    });
    vi.useFakeTimers();
    onValue.mockImplementation((ref, callback) => {
      callback({
        val: () => ({
          item1: { name: 'Test Item', completed: false },
        }),
      });
      return vi.fn();
    });
  });

  it('renders the grocery list', () => {
    render(
      <BrowserRouter>
        <GroceryList />
      </BrowserRouter>
    );

    expect(screen.getByText('Test Item')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Add new item...')).toBeInTheDocument();
  });

  it('adds a new item', async () => {
    push.mockImplementation(vi.fn());

    render(
      <BrowserRouter>
        <GroceryList />
      </BrowserRouter>
    );

    const input = screen.getByPlaceholderText('Add new item...');
    const form = input.closest('form');

    fireEvent.change(input, { target: { value: 'New Item' } });
    fireEvent.submit(form);

    expect(push).toHaveBeenCalled();
  });

  it('toggles item completion', () => {
    update.mockImplementation(vi.fn());

    render(
      <BrowserRouter>
        <GroceryList />
      </BrowserRouter>
    );

    const checkbox = screen.getByTestId('toggle-item');
    fireEvent.click(checkbox);

    expect(update).toHaveBeenCalled();
  });

  it('deletes an item', () => {
    remove.mockImplementation(vi.fn());

    render(
      <BrowserRouter>
        <GroceryList />
      </BrowserRouter>
    );

    const deleteButton = screen.getByTestId('delete-item');
    fireEvent.click(deleteButton);

    expect(remove).toHaveBeenCalled();
  });

  it('navigates to home when home button is clicked', () => {
    const mockNavigate = vi.fn();
    vi.mocked(useNavigate).mockReturnValue(mockNavigate);

    render(
      <BrowserRouter>
        <GroceryList />
      </BrowserRouter>
    );

    const homeButton = screen.getByTestId('home-button');
    fireEvent.click(homeButton);

    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('copies URL to clipboard when copy button is clicked', async () => {
    render(
      <BrowserRouter>
        <GroceryList />
      </BrowserRouter>
    );

    const copyButton = screen.getByTestId('copy-url-button');
    expect(copyButton).toHaveTextContent('Copy URL');

    await act(async () => {
      fireEvent.click(copyButton);
    });

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(window.location.href);
    expect(copyButton).toHaveTextContent('Copied!');

    await act(async () => {
      vi.advanceTimersByTime(2000);
    });

    expect(copyButton).toHaveTextContent('Copy URL');
  });

  afterEach(() => {
    vi.useRealTimers();
  });
});