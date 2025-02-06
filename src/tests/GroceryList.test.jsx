import { render, screen, fireEvent } from '@testing-library/react';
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
});