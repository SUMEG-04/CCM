import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import Button from './Button'

describe('Button Component', () => {
  it('renders with label text', () => {
    render(<Button label="Click Me" onClick={() => {}} />)
    expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument()
  })

  it('triggers onClick handler when clicked', () => {
    const handleClick = vi.fn()
    render(<Button label="Clickable" onClick={handleClick} />)
    fireEvent.click(screen.getByRole('button', { name: /clickable/i }))
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('renders badge notification when provided', () => {
    render(<Button label="Messages" onClick={() => {}} notification={5} />)
    expect(screen.getByText('5')).toBeInTheDocument()
  })
})
