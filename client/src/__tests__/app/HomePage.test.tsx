import { render, screen } from '@testing-library/react'

import HomePage from '@/pages/HomePage'

jest.mock('@/components/home', () => ({
  Hero: jest.fn(() => <div data-testid="hero">Hero</div>),
  Slider: jest.fn(() => <div data-testid="slider">Slider</div>),
  MobileCatalogControlsContainer: jest.fn(() => (
    <div data-testid="product-controls">MobileCatalogControlsContainer</div>
  )),
  CatalogSection: jest.fn(() => (
    <div data-testid="product-list">CatalogSection</div>
  )),
}))

describe('HomePage', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders all main components', () => {
    render(<HomePage />)

    expect(screen.getByTestId('slider')).toBeInTheDocument()
    expect(screen.getByTestId('product-controls')).toBeInTheDocument()
    expect(screen.getByTestId('product-list')).toBeInTheDocument()
  })

  it('sets the document title', () => {
    render(<HomePage />)
    expect(document.title).toBe('E-Commerce | React App')
  })
})
