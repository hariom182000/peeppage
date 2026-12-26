import { Icon } from '../../ui/icons.tsx'

type Props = { page: number; count: number; onGoTo: (page: number) => void }

export function PageNav({ page, count, onGoTo }: Props) {
  return (
    <>
      <button
        className="icon-btn"
        disabled={page <= 1}
        onClick={() => onGoTo(page - 1)}
        aria-label="Previous page"
      >
        <Icon name="left" />
      </button>
      <span className="reader-count">{page} / {count}</span>
      <button
        className="icon-btn"
        disabled={page >= count}
        onClick={() => onGoTo(page + 1)}
        aria-label="Next page"
      >
        <Icon name="right" />
      </button>
    </>
  )
}
