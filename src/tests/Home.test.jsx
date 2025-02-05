import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { vi } from 'vitest';
import Home from '../components/Home';
import { push, ref } from 'firebase/database';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

describe('Home', () => {
  it('renders the home page', () => {
    render(
      <BrowserRouter>
        <Home />
      </BrowserRouter>
    );

    expect(screen.getByText('Grocery List App')).toBeInTheDocument();
    expect(screen.getByText('Create New List')).toBeInTheDocument();
  });

  it('creates a new list when button is clicked', async () => {
    const mockPush = vi.fn().mockReturnValue({ key: 'test-id' });
    push.mockImplementation(mockPush);
    ref.mockReturnValue({});

    render(
      <BrowserRouter>
        <Home />
      </BrowserRouter>
    );

    const button = screen.getByText('Create New List');
    await fireEvent.click(button);

    expect(push).toHaveBeenCalled();
  });
});