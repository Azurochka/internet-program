// Заготовки карточек на время загрузки каталога.
export function SkeletonCards({ count = 8 }) {
  return (
    <div className="tool-grid" aria-busy="true" aria-label="Загружаем инструмент">
      {Array.from({ length: count }, (_, index) => (
        <div className="tool-card skeleton" key={index}>
          <div className="skeleton-image" />
          <div className="tool-card-body">
            <div className="skeleton-line" />
            <div className="skeleton-line skeleton-line-short" />
          </div>
        </div>
      ))}
    </div>
  )
}
