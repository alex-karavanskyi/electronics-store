import Modal from '@/shared/ui/Modal'
import { useState } from 'react'
import { HiOutlineXMark } from 'react-icons/hi2'
import type { Sorting } from '@/shared/filters/productFilters'

import Filters from './Filters'
import Sort from './Sort'
import {
  FilterFields,
  HandleClearButtonFn,
  HandleFiltersFn,
} from './filterTypes'

import styles from './MobileCatalogControls.module.scss'

interface MobileCatalogControlsProps extends FilterFields {
  total: number
  isLoading: boolean
  sort: Sorting
  isFiltersOpen: boolean
  handleFilters: HandleFiltersFn
  handleClearButton: HandleClearButtonFn
  setIsFiltersOpen: (value: boolean) => void
}

const MobileCatalogControls: React.FC<MobileCatalogControlsProps> = ({
  isFiltersOpen,
  total,
  isLoading,
  sort,
  category,
  price,
  minPrice,
  min_price,
  max_price,
  handleFilters,
  handleClearButton,
  setIsFiltersOpen,
}) => {
  const [isSortOpen, setIsSortOpen] = useState(false)

  return (
    <>
      <aside className={styles.conteiner}>
        <button
          className={styles.mobileFiltersToggle}
          onClick={() => setIsFiltersOpen(true)}
        >
          Filters
        </button>
        <hr className={styles.horizontalLine} />
        <button
          className={styles.mobileFiltersToggle}
          onClick={() => setIsSortOpen(true)}
        >
          Sort
        </button>
      </aside>

      {isFiltersOpen && (
        <Modal
          title="Filters"
          className={styles.sidebarOverlay}
          onClose={() => setIsFiltersOpen(false)}
        >
          <div
            className={[styles.sidebarContent, styles['right']]
              .filter(Boolean)
              .join(' ')}
            onClick={e => e.stopPropagation()}
          >
            <button
              type="button"
              className={styles.closeButton}
              onClick={() => setIsFiltersOpen(false)}
            >
              Close filters
              <HiOutlineXMark aria-hidden="true" focusable="false" />
            </button>
            <Filters
              category={category}
              price={price}
              minPrice={minPrice}
              min_price={min_price}
              max_price={max_price}
              handleFilters={handleFilters}
              handleClearButton={handleClearButton}
            />
          </div>
        </Modal>
      )}

      {isSortOpen && (
        <Modal
          title="Sort products"
          className={styles.sidebarOverlay}
          onClose={() => setIsSortOpen(false)}
        >
          <div
            className={[styles.sidebarContent, styles['left']]
              .filter(Boolean)
              .join(' ')}
            onClick={e => e.stopPropagation()}
          >
            <button
              type="button"
              className={styles.closeButton}
              onClick={() => setIsSortOpen(false)}
            >
              Close sorting
              <HiOutlineXMark aria-hidden="true" focusable="false" />
            </button>
            <Sort
              total={total}
              isLoading={isLoading}
              sort={sort}
              handleFilters={handleFilters}
            />
          </div>
        </Modal>
      )}
    </>
  )
}

export default MobileCatalogControls
