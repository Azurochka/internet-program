import { useSearchParams } from 'react-router'
import CatalogStatus from '../components/CatalogStatus.jsx'
import Filters from '../components/Filters.jsx'
import Pagination from '../components/Pagination.jsx'
import ProductList from '../components/ProductList.jsx'
import ProductSkeleton from '../components/ProductSkeleton.jsx'
import RecentlyViewed from '../components/RecentlyViewed.jsx'
import { useCatalog } from '../context/CatalogContext.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import {
  PAGE_SIZE,
  filterProducts,
  filtersFromSearchParams,
  filtersToSearchParams,
  pageFromSearchParams,
  sortProducts,
} from '../utils/catalog.js'

const skeletonKeys = [1, 2, 3, 4, 5, 6]

function CatalogPage() {
  const { products, status } = useCatalog()
  const [searchParams, setSearchParams] = useSearchParams()
  useDocumentTitle('Каталог')

  const filters = filtersFromSearchParams(searchParams)
  const categories = [...new Set(products.map((product) => product.category))].toSorted()
  const visibleProducts = sortProducts(filterProducts(products, filters), filters.sort)
  const totalPages = Math.max(1, Math.ceil(visibleProducts.length / PAGE_SIZE))
  const page = pageFromSearchParams(searchParams, totalPages)
  const pageProducts = visibleProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  // номер страницы не входит в filtersToSearchParams, поэтому смена фильтра ведёт на первую
  function searchFor(pageNumber) {
    const params = filtersToSearchParams(filters)
    if (pageNumber > 1) {
      params.page = String(pageNumber)
    }
    return `?${new URLSearchParams(params).toString()}`
  }

  function updateFilter(name, value) {
    const nextFilters = { ...filters, [name]: value }
    setSearchParams(filtersToSearchParams(nextFilters), { replace: name === 'query' })
  }

  function resetFilters() {
    setSearchParams({})
  }

  if (status === 'loading') {
    return (
      <section className="product-list" aria-label="Загрузка каталога">
        {skeletonKeys.map((key) => (
          <ProductSkeleton key={key} />
        ))}
      </section>
    )
  }

  if (status !== 'success') {
    return <CatalogStatus />
  }

  return (
    <>
      <Filters
        filters={filters}
        categories={categories}
        onChange={updateFilter}
        onReset={resetFilters}
      />
      <RecentlyViewed products={products} />
      <p className="found">
        Найдено {visibleProducts.length} из {products.length}
      </p>
      <ProductList products={pageProducts} onReset={resetFilters} />
      <Pagination page={page} totalPages={totalPages} searchFor={searchFor} />
    </>
  )
}

export default CatalogPage
