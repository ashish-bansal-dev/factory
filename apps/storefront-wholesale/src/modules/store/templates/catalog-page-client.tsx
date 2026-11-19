"use client"

import React, { useMemo } from "react"
import { HttpTypes } from "@medusajs/types"
import { BrandDTO } from "@lib/data/brand"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { useInfiniteProducts } from "@lib/hooks/use-infinite-products"
import { useFilterParams } from "@lib/hooks/use-filter-params"
import CatalogFilterBar from "@modules/store/components/catalog-filter-bar"
import ProductPreview from "@modules/products/components/product-preview"
import InfiniteScrollSentinel from "@modules/store/components/infinite-scroll-sentinel"

interface CatalogPageClientProps {
  initialProducts: HttpTypes.StoreProduct[]
  initialCount: number
  categories?: HttpTypes.StoreProductCategory[]
  brands?: BrandDTO[]
  region: HttpTypes.StoreRegion
  countryCode: string
  sortBy?: SortOptions
  categoryId?: string
  brandId?: string
}

const EMPTY_CATEGORIES: HttpTypes.StoreProductCategory[] = []
const EMPTY_BRANDS: BrandDTO[] = []

export default function CatalogPageClient({
  initialProducts,
  initialCount,
  categories = EMPTY_CATEGORIES,
  brands = EMPTY_BRANDS,
  region,
  countryCode,
  sortBy = "created_at",
  categoryId,
  brandId,
}: CatalogPageClientProps) {
  const { filters } = useFilterParams()

  const queryParams = useMemo(() => {
    const params: Record<string, any> = {}
    if (categoryId) {
      params.category_id = [categoryId]
    }
    if (brandId) {
      params.brand_id = brandId
    }
    return params
  }, [categoryId, brandId])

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

  // Optional client-side refinement for margin metadata
  const displayedProducts = useMemo(() => {
    let result = products

    if (filters.margin) {
      const minMargin = Number(filters.margin)
      result = result.filter((p) => {
        const pMargin = Number(p.metadata?.estimated_margin) || 0
        return pMargin >= minMargin
      })
    }

    return result
  }, [products, filters.margin])

  return (
    <div className="w-full">
      {/* Sticky Horizontal Filter Bar */}
      <CatalogFilterBar
        categories={categories}
        brands={brands}
        totalCount={totalCount}
        showCategoryFilter={true}
        showBrandFilter={true}
      />

      {displayedProducts.length === 0 ? (
        <div className="text-center py-24 bg-sand-50 rounded-2xl border border-stone-200">
          <h3 className="font-serif text-lg font-bold text-charcoal-900 mb-1">
            No products found
          </h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Try adjusting your category, brand, or sort filters to discover more wholesale items.
          </p>
        </div>
      ) : (
        <ul
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5 2xl:grid-cols-6 gap-3 sm:gap-4.5"
          data-testid="products-list"
        >
          {displayedProducts.map((p) => (
            <li key={p.id}>
              <ProductPreview product={p} region={region} />
            </li>
          ))}
        </ul>
      )}

      {/* Infinite Scroll Sentinel + Fallback Load More Button */}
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
