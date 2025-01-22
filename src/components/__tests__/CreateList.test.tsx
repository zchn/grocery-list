import { screen, fireEvent } from '@testing-library/react'
import { CreateList } from '../CreateList'
import { vi } from 'vitest'
import { useNavigate } from 'react-router-dom'
import { render } from '../../test/test-utils'

// Mock Firebase
vi.mock('../../config/firebase', () => ({
  db: {}
}))

vi.mock('firebase/firestore', () => ({
  collection: vi.fn(),
  addDoc: vi.fn(() => Promise.resolve({ id: 'test-id' }))
}))

// Mock React Router
vi.mock('react-router-dom', () => ({
  useNavigate: vi.fn()
}))

describe('CreateList', () => {
  it('creates a new list and navigates to it', async () => {
    const mockNavigate = vi.fn()
    ;(useNavigate as any).mockReturnValue(mockNavigate)

    render(<CreateList />)
    const createButton = screen.getByText('Create New Grocery List')

    fireEvent.click(createButton)

    // Wait for navigation
    await vi.waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/list/test-id')
    })
  })
})
