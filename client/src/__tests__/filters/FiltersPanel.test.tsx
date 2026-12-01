import { act, fireEvent, render, screen } from '@testing-library/react'
import { useLocation } from 'react-router-dom'
import { CatalogRouter } from '../support/CatalogRouter'
import Filters from '@/components/home/filters/Filters'
import { useFilters } from '@/components/home/hooks/useFilters'
import { useProductFilters } from '@/components/home/hooks/useProductFilters'
import { useHomeProducts } from '@/shared/hooks/useProducts'

jest.mock('@/shared/hooks/useProducts')

function Panel() {
  const { filters } = useProductFilters()
  const handlers = useFilters()
  const location = useLocation()
  return (
    <>
      <Filters
        category={filters.category}
        price={filters.price ?? 2000}
        minPrice={filters.minPrice ?? 0}
        min_price={0}
        max_price={2000}
        {...handlers}
      />
      <output data-testid="url">{location.search}</output>
    </>
  )
}

beforeEach(() => {
  jest.useFakeTimers()
  jest.mocked(useHomeProducts).mockReturnValue({
    data: { categories: ['laptops', 'phones'], featured: [] },
    isPending: false,
    error: null,
    isFetching: false,
    refetch: jest.fn(),
  } as unknown as ReturnType<typeof useHomeProducts>)
})

afterEach(() => {
  jest.clearAllTimers()
  jest.useRealTimers()
})

it('resets a pending search even before it reaches the URL', async () => {
  render(
    <CatalogRouter>
      <Panel />
    </CatalogRouter>
  )
  const input = screen.getByRole('searchbox', { name: /search/i })
  fireEvent.change(input, { target: { value: 'Laptop' } })
  fireEvent.click(screen.getByRole('button', { name: 'Reset all' }))
  expect(input).toHaveValue('')
  await act(async () => {
    await jest.advanceTimersByTimeAsync(600)
  })
  expect(screen.getByTestId('url')).toBeEmptyDOMElement()
  expect(screen.getByText('All products')).toBeVisible()
})

it('counts selected categories and the price range and clears them together', async () => {
  render(
    <CatalogRouter
      initialEntries={[
        '/?category=laptops&minPrice=200&price=1600&campaign=sale',
      ]}
    >
      <Panel />
    </CatalogRouter>
  )
  expect(screen.getByText('2 filters active')).toBeVisible()
  expect(screen.getByRole('checkbox', { name: 'laptops' })).toBeChecked()
  fireEvent.click(screen.getByRole('button', { name: 'Reset all' }))
  await act(async () => {
    await jest.advanceTimersByTimeAsync(600)
  })
  expect(screen.getByRole('checkbox', { name: 'laptops' })).not.toBeChecked()
  expect(
    screen.getByRole('spinbutton', { name: /minimum price/i })
  ).toHaveValue(0)
  expect(
    screen.getByRole('spinbutton', { name: /maximum price/i })
  ).toHaveValue(2000)
  expect(screen.getByTestId('url')).toHaveTextContent('?campaign=sale')
})
