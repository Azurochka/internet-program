import { Link } from 'react-router'

function Pagination({ page, totalPages, searchFor }) {
  if (totalPages <= 1) {
    return null
  }

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1)

  return (
    <nav className="pagination" aria-label="Страницы каталога">
      {pages.map((number) =>
        number === page ? (
          <span key={number} className="pagination-current">
            {number}
          </span>
        ) : (
          <Link key={number} to={{ search: searchFor(number) }}>
            {number}
          </Link>
        ),
      )}
    </nav>
  )
}

export default Pagination
