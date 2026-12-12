import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { fetchCategories, fetchProductsPage } from '../api.js'
import Filters from '../components/Filters.jsx'
import Pagination from '../components/Pagination.jsx'
import ProductList from '../components/ProductList.jsx'
import ProductSkeleton from '../components/ProductSkeleton.jsx'
import RecentlyViewed from '../components/RecentlyViewed.jsx'
import { useCatalog } from '../context/CatalogContext.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import {
  PAGE_SIZE,
  filtersFromSearchParams,
  filtersToApiParams,
  filtersToSearchParams,
  pageFromSearchParams,
} from '../utils/catalog.js'

const skeletonKeys = [1, 2, 3, 4, 5, 6]

function CatalogPage() {
  const { products } = useCatalog()
  const [searchParams, setSearchParams] = useSearchParams()
  const [categories, setCategories] = useState([])
  const [result, setResult] = useState({ apiQuery: null, data: null, error: null })
  useDocumentTitle('Каталог')

  const filters = filtersFromSearchParams(searchParams)
  const page = pageFromSearchParams(searchParams)
  // строка, а не объект: эффект должен перезапускаться только при смене запроса
  const apiQuery = new URLSearchParams(filtersToApiParams(filters, page)).toString()

  useEffect(() => {
    let ignore = false
    fetchCategories()
      .then((data) => {
        if (!ignore) {
          setCategories(data)
        }
      })
      .catch(() => {
        // без списка категорий каталог всё равно работает
      })
    return () => {
      ignore = true
    }
  }, [])

  useEffect(() => {
    let ignore = false
    fetchProductsPage(new URLSearchParams(apiQuery))
      .then((data) => {
        if (!ignore) {
          setResult({ apiQuery, data, error: null })
        }
      })
      .catch((error) => {
        if (!ignore) {
          setResult({ apiQuery, data: null, error })
        }
      })
    return () => {
      ignore = true
    }
  }, [apiQuery])

  function updateFilter(name, value) {
    const nextFilters = { ...filters, [name]: value }
    setSearchParams(filtersToSearchParams(nextFilters), { replace: name === 'query' })
  }

  function resetFilters() {
    setSearchParams({})
  }

  // номер страницы не входит в filtersToSearchParams, поэтому смена фильтра ведёт на первую
  function searchFor(pageNumber) {
    const params = filtersToSearchParams(filters)
    if (pageNumber > 1) {
      params.page = String(pageNumber)
    }
    return `?${new URLSearchParams(params).toString()}`
  }

  let content
  if (result.apiQuery !== apiQuery) {
    content = (
      <section className="product-list" aria-label="Загрузка каталога">
        {skeletonKeys.map((key) => (
          <ProductSkeleton key={key} />
        ))}
      </section>
    )
  } else if (result.error?.status === 404 && page > 1) {
    content = (
      <p className="empty">
        Такой страницы нет. <Link to={searchFor(1)}>Перейти на первую</Link>
      </p>
    )
  } else if (result.error) {
    content = (
      <div className="load-error">
        <p>Не удалось загрузить каталог. {result.error.message}</p>
      </div>
    )
  } else {
    const totalPages = Math.max(1, Math.ceil(result.data.count / PAGE_SIZE))
    content = (
      <>
        <p className="found">
          Найдено {result.data.count} из {products.length || result.data.count}
        </p>
        <ProductList products={result.data.results} onReset={resetFilters} />
        <Pagination page={page} totalPages={totalPages} searchFor={searchFor} />
      </>
    )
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
      {content}
    </>
  )
}

export default CatalogPage
