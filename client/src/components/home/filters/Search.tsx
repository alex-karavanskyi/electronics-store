import { RxCross2 } from 'react-icons/rx'
import { HiOutlineMagnifyingGlass } from 'react-icons/hi2'
import { useId } from 'react'

import { useProductSearch } from '@/components/home/hooks/useProductSearch'
import type { HandleFiltersFn } from './filterTypes'

import styles from './Search.module.scss'

type SearchProps = {
  handleFilters: HandleFiltersFn
}

const Search = ({ handleFilters }: SearchProps) => {
  const search = useProductSearch(handleFilters)
  return <SearchField {...search} />
}

export const SearchField = ({
  text,
  changeText,
  clearSearch,
}: Pick<
  ReturnType<typeof useProductSearch>,
  'text' | 'changeText' | 'clearSearch'
>) => {
  const id = useId()

  return (
    <div className={styles.container}>
      <label className={styles.label} htmlFor={id}>
        Search products
      </label>
      <div className={styles.inputWrap}>
        <HiOutlineMagnifyingGlass
          className={styles.searchIcon}
          aria-hidden="true"
        />
        <input
          id={id}
          data-cy="search"
          type="search"
          name="text"
          placeholder="Find a product…"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          className={styles.search__input}
          value={text}
          onChange={event => changeText(event.currentTarget.value)}
        />
        {text && (
          <button
            type="button"
            className={styles.search__clear}
            onClick={clearSearch}
            aria-label="Clear search"
          >
            <RxCross2 size={16} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  )
}

export default Search
