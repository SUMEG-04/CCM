import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import Header from './Header'
import * as AuthContextModule from '../../context/AuthContext'

vi.mock('../../context/AuthContext', () => ({
  useAuth: vi.fn(),
}))

describe('Header Component', () => {
  const mockLogout = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders login and register navigation when user is unauthenticated', () => {
    vi.mocked(AuthContextModule.useAuth).mockReturnValue({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      logout: mockLogout,
    })

    render(
      <MemoryRouter>
        <Header title="Health Checker" />
      </MemoryRouter>
    )

    expect(screen.getByText('Health Checker')).toBeInTheDocument()
    expect(screen.getByText('Login')).toBeInTheDocument()
    expect(screen.getByText('Register')).toBeInTheDocument()
  })

  it('renders profile circle with initial and full name when authenticated, and opens popup on click', () => {
    vi.mocked(AuthContextModule.useAuth).mockReturnValue({
      user: {
        username: 'johndoe',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
      },
      token: 'jwt-token-123',
      isAuthenticated: true,
      isLoading: false,
      logout: mockLogout,
    })

    render(
      <MemoryRouter>
        <Header title="Health Checker" />
      </MemoryRouter>
    )

    // Initial avatar in button
    expect(screen.getByText('J')).toBeInTheDocument()
    expect(screen.getByText('John Doe')).toBeInTheDocument()

    // Pop up should not be open initially
    expect(screen.queryByText('@johndoe')).not.toBeInTheDocument()

    // Click profile trigger to open popup
    const trigger = screen.getByRole('button', { name: /J John Doe/i })
    fireEvent.click(trigger)

    // Popup is now visible with user info
    expect(screen.getByText('@johndoe')).toBeInTheDocument()
    expect(screen.getByText('john@example.com')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /log out/i })).toBeInTheDocument()

    // Click logout
    fireEvent.click(screen.getByRole('button', { name: /log out/i }))
    expect(mockLogout).toHaveBeenCalledTimes(1)
  })
})
