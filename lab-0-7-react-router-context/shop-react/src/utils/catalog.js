export const defaultFilters = {
  query: '',
  category: '',
  onlyInStock: false,
  sort: 'default',
}

export function filtersFromSearchParams(searchParams) {
  return {
    query: searchParams.get('q') ?? '',
    category: searchParams.get('category') ?? '',
    onlyInStock: searchParams.get('stock') === '1',
    sort: searchParams.get('sort') ?? 'default',
  }
}

export function filtersToSearchParams(filters) {
  const params = {}
  if (filters.query !== '') {
    params.q = filters.query
  }
  if (filters.category !== '') {
    params.category = filters.category
  }
  if (filters.onlyInStock) {
    params.stock = '1'
  }
  if (filters.sort !== 'default') {
    params.sort = filters.sort
  }
  return params
}

export function filterProducts(products, filters) {
  const query = filters.query.trim().toLowerCase()

  return products.filter(
    (product) =>
      product.title.toLowerCase().includes(query) &&
      (filters.category === '' || product.category === filters.category) &&
      (!filters.onlyInStock || product.stock > 0),
  )
}

export function sortProducts(products, sort) {
  if (sort === 'price-asc') {
    return products.toSorted((a, b) => a.price - b.price)
  }
  if (sort === 'price-desc') {
    return products.toSorted((a, b) => b.price - a.price)
  }
  if (sort === 'title') {
    return products.toSorted((a, b) => a.title.localeCompare(b.title, 'ru'))
  }
  return products
}

export const PAGE_SIZE = 4

// как Paginator.get_page в Django: мусор — первая страница, слишком большой номер — последняя
export function pageFromSearchParams(searchParams, totalPages) {
  const page = Number.parseInt(searchParams.get('page') ?? '1', 10)
  if (Number.isNaN(page) || page < 1) {
    return 1
  }
  return Math.min(page, totalPages)
}
