export function ErrorMessage({ error, onRetry }) {
  return (
    <div className="state state-error" role="alert">
      <p>{error.message}</p>
      {onRetry && <button type="button" className="button button-outline" onClick={onRetry}>Повторить</button>}
    </div>
  )
}

export function EmptyMessage({ children }) {
  return <div className="state">{children}</div>
}

export function Loading({ text = 'Загружаем…' }) {
  return <p className="state" aria-busy="true">{text}</p>
}
