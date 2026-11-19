"use client"

import React, { useMemo } from "react"
import { HttpTypes } from "@medusajs/types"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { useInfiniteProducts } from "@lib/hooks/use-infinite-products"
import { useFilterParams } from "@lib/hooks/use-filter-params"
import CatalogFilterBar from "@modules/store/components/catalog-filter-bar"
import ProductPreview from "@modules/products/components/product-preview"
import InfiniteScrollSentinel from "@modules/store/components/infinite-scroll-sentinel"

interface CategoryPageClientProps {
  category: HttpTypes.StoreProductCategory
  categoryIds?: string[]
  initialProducts: HttpTypes.StoreProduct[]
  initialCount: number
  region: HttpTypes.StoreRegion
  countryCode: string
  sortBy?: SortOptions
}

export default function CategoryPageClient({
  category,
  categoryIds,
  initialProducts,
  initialCount,
  region,
  countryCode,
  sortBy = "created_at",
}: CategoryPageClientProps) {
  const { filters } = useFilterParams()

  const effectiveCategoryIds = useMemo(() => {
    if (categoryIds && categoryIds.length > 0) {
      return categoryIds
    }
    return [category.id]
  }, [category.id, categoryIds])

  const queryParams = useMemo(() => {
    return {
      category_id: effectiveCategoryIds,
    }
  }, [effectiveCategoryIds])

  const {
    products,
    hasMore,
    isLoading,
    loadMore,
    sentinelRef,
    totalCount,
  } = useInfiniteProducts({
    countryCode,
    initialProducts,
    initialCount,
    queryParams,
    sortBy: filters.sortBy || sortBy,
  })

  const displayedProducts = useMemo(() => {
    let result = products

    if (filters.margin) {
      const minMargin = Number(filters.margin)
      result = result.filter(
        (p) => (Number(p.metadata?.estimated_margin) || 0) >= minMargin
      )
    }

    return result
  }, [products, filters.margin])

  return (
    <div className="w-full font-sans">
      {/* Filter and Sort Bar */}
      <CatalogFilterBar
        totalCount={totalCount}
        showCategoryFilter={false}
        showBrandFilter={false}
      />

      {/* Products Grid */}
      {displayedProducts.length === 0 ? (
        <div className="text-center py-20 bg-sand-50 rounded-2xl border border-stone-200">
          <h3 className="font-serif text-lg font-bold text-charcoal-900 mb-1">
            No products found
          </h3>
          <p className="text-xs text-stone-500">
            No products in this category match your active filters.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5 2xl:grid-cols-6 gap-3 sm:gap-4.5">
          {displayedProducts.map((product) => (
            <li key={product.id}>
              <ProductPreview product={product} region={region} />
            </li>
          ))}
        </ul>
      )}

      {/* Infinite Scroll Sentinel */}
      <InfiniteScrollSentinel
        sentinelRef={sentinelRef}
        hasMore={hasMore}
        isLoading={isLoading}
        loadMore={loadMore}
        currentCount={displayedProducts.length}
        totalCount={totalCount}
      />
    </div>
  )
}
