export const defaultFilters = {
  query: '',
  category: '',
  onlyInStock: false,
  sort: 'default',
}

// значения выпадающего списка сортировки → параметр ordering в DRF
const ORDERING = {
  'price-asc': 'price',
  'price-desc': '-price',
  title: 'name',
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

// параметры адреса страницы каталога → параметры запроса к API
export function filtersToApiParams(filters, page) {
  const params = {}
  if (filters.query.trim() !== '') {
    params.search = filters.query.trim()
  }
  if (filters.category !== '') {
    params.category = filters.category
  }
  if (filters.onlyInStock) {
    params.in_stock = '1'
  }
  if (ORDERING[filters.sort]) {
    params.ordering = ORDERING[filters.sort]
  }
  if (page > 1) {
    params.page = String(page)
  }
  return params
}

export const PAGE_SIZE = 8

// мусор в ?page= — первая страница; слишком большой номер отклонит сервер (404)
export function pageFromSearchParams(searchParams) {
  const page = Number.parseInt(searchParams.get('page') ?? '1', 10)
  return Number.isNaN(page) || page < 1 ? 1 : page
}
