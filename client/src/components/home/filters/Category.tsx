import { useHomeProducts } from '@/shared/hooks/useProducts'
import { FilterName, HandleFiltersFn } from './filterTypes'
import CategorySkeleton from './CategorySkeleton'

import styles from './Category.module.scss'
import RequestError from '@/shared/ui/RequestError'

interface CategoryProps {
  selectedCategories: string[]
  handleFilters: HandleFiltersFn
}

const Category: React.FC<CategoryProps> = ({
  selectedCategories,
  handleFilters,
}) => {
  const { data, isPending, error, isFetching, refetch } = useHomeProducts()
  const categories = data?.categories ?? []

  return (
    <fieldset className={styles.container}>
      <legend className={styles.heading}>
        <span className={styles.headingRow}>
          Categories
          <span
            className={styles.count}
            aria-label={`${selectedCategories.length} categories selected`}
          >
            {selectedCategories.length}
          </span>
        </span>
      </legend>
      <div className={styles.options}>
        {error && (
          <RequestError
            message={
              data === undefined
                ? 'Unable to load categories. Please try again.'
                : 'Could not refresh categories. Showing previously loaded categories.'
            }
            onRetry={() => {
              void refetch()
            }}
            isRetrying={isFetching}
            background={data !== undefined}
          />
        )}
        {isPending ? (
          <div
            className={styles.loading}
            role="status"
            aria-label="Loading categories"
          >
            <span className={styles.loadingText}>Loading categories...</span>
            <CategorySkeleton />
          </div>
        ) : !error && categories.length === 0 ? (
          <p>No categories available.</p>
        ) : (
          categories.map(category => {
            const isActive = selectedCategories.includes(category)

            return (
              <label
                className={[styles.categoryLabel, isActive ? styles.active : '']
                  .filter(Boolean)
                  .join(' ')}
                key={category}
                data-cy="category"
              >
                <input
                  className={styles.categoryInput}
                  type="checkbox"
                  checked={isActive}
                  onChange={() => handleFilters(FilterName.Category, category)}
                />
                <span
                  aria-hidden="true"
                  className={[
                    styles.checkboxIndicator,
                    isActive ? styles.active : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                />
                <span className={styles.labelText}>{category}</span>
              </label>
            )
          })
        )}
      </div>
    </fieldset>
  )
}

export default Category
