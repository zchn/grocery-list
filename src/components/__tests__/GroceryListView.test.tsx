import { screen, fireEvent } from '@testing-library/react'
import { GroceryListView } from '../GroceryListView'
import { vi } from 'vitest'
import { render } from '../../test/test-utils'

// Mock Firebase
vi.mock('../../config/firebase', () => ({
  db: {}
}))

vi.mock('firebase/firestore', () => ({
  doc: vi.fn(),
  onSnapshot: vi.fn((_, callback) => {
    callback({
      exists: () => true,
      data: () => ({
        items: [
          {
            id: '1',
            name: 'Test Item',
            completed: false,
            createdAt: { toDate: () => new Date() }
          }
        ],
        createdAt: { toDate: () => new Date() },
        updatedAt: { toDate: () => new Date() }
      })
    })
    return vi.fn()
  }),
  updateDoc: vi.fn()
}))

describe('GroceryListView', () => {
  it('renders grocery list items', () => {
    render(<GroceryListView listId="test-id" />)
    expect(screen.getByText('Test Item')).toBeInTheDocument()
  })

  it('allows adding new items', () => {
    render(<GroceryListView listId="test-id" />)
    const input = screen.getByPlaceholderText('Add new item')
    const addButton = screen.getByText('Add Item')

    fireEvent.change(input, { target: { value: 'New Item' } })
    fireEvent.click(addButton)

    expect(input).toHaveValue('')
  })
})
