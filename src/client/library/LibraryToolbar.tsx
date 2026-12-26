import { Icon } from '../ui/icons.tsx'
import { SORTS, type Sort } from './sort.ts'

type Props = { query: string; onQuery: (q: string) => void; sort: Sort; onSort: (s: Sort) => void }

export function LibraryToolbar({ query, onQuery, sort, onSort }: Props) {
  return (
    <div className="toolbar" role="search">
      <label className="toolbar-search">
        <Icon name="search" size={16} />
        <input type="search" value={query} onChange={(e) => onQuery(e.target.value)} placeholder="Search titles" aria-label="Search titles" />
      </label>
      <label className="toolbar-sort">
        <span>Sort</span>
        <select value={sort} onChange={(e) => onSort(e.target.value as Sort)}>
          {Object.entries(SORTS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
    </div>
  )
}
