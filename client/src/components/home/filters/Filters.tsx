import ClearButton from './ClearButton'
import Price from './Price'
import { SearchField } from './Search'
import Category from './Category'
import { HiOutlineAdjustmentsHorizontal, HiOutlineCheck } from 'react-icons/hi2'
import { useProductSearch } from '../hooks/useProductSearch'
import {
  FilterFields,
  HandleClearButtonFn,
  HandleFiltersFn,
} from './filterTypes'

import styles from './Filters.module.scss'

interface FiltersProps extends FilterFields {
  handleFilters: HandleFiltersFn
  handleClearButton: HandleClearButtonFn
}

const Filters: React.FC<FiltersProps> = ({
  category,
  price,
  minPrice,
  min_price,
  max_price,
  handleFilters,
  handleClearButton,
}) => {
  const search = useProductSearch(handleFilters)
  const activeCount =
    category.length +
    Number(Boolean(search.text.trim())) +
    Number(price !== max_price || (minPrice ?? min_price) !== min_price)
  const reset = () => {
    search.resetSearchDraft()
    handleClearButton()
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h3 className={styles.heading}>
          <HiOutlineAdjustmentsHorizontal aria-hidden="true" />
          Filters
        </h3>
        <ClearButton handleClearButton={reset} />
      </header>
      <SearchField {...search} />
      <div className={styles.section}>
        <Category selectedCategories={category} handleFilters={handleFilters} />
      </div>
      <div className={styles.section}>
        <Price
          price={price}
          minPrice={minPrice}
          min_price={min_price}
          max_price={max_price}
          handleFilters={handleFilters}
        />
      </div>
      <p className={styles.status} role="status">
        <HiOutlineCheck aria-hidden="true" />
        {activeCount
          ? `${activeCount} ${activeCount === 1 ? 'filter' : 'filters'} active`
          : 'All products'}
      </p>
    </div>
  )
}

export default Filters
