import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import CommonInput from './CommonInput'

describe('CommonInput Component', () => {
  it('renders input with label and placeholder', () => {
    render(
      <CommonInput
        label="Username"
        name="username"
        value=""
        onChange={() => {}}
        placeholder="Enter your username"
      />
    )
    expect(screen.getByText('Username')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Enter your username')).toBeInTheDocument()
  })

  it('invokes onChange when user types', () => {
    const handleChange = vi.fn()
    render(
      <CommonInput
        label="Email"
        name="email"
        value="test"
        onChange={handleChange}
        placeholder="Email"
      />
    )
    const input = screen.getByPlaceholderText('Email')
    fireEvent.change(input, { target: { value: 'test@example.com' } })
    expect(handleChange).toHaveBeenCalledTimes(1)
  })
})
