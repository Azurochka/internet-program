import { useFavorite } from '../hooks/useFavorite.js'

export function FavoriteButton({ toolId, initial, large = false }) {
  const { isFavorite, toggle, error } = useFavorite(toolId, initial)
  return (
    <span className="favorite">
      <button
        type="button"
        className={`favorite-button${large ? ' favorite-button-large' : ''}`}
        aria-pressed={isFavorite}
        aria-label={isFavorite ? 'Убрать из избранного' : 'В избранное'}
        title={isFavorite ? 'Убрать из избранного' : 'В избранное'}
        onClick={toggle}
      >
        {isFavorite ? '♥' : '♡'}
      </button>
      {error && <span className="favorite-error" role="alert">{error}</span>}
    </span>
  )
}
