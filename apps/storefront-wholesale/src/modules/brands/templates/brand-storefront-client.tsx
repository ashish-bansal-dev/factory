"use client"

import React, { useMemo } from "react"
import { BrandDTO } from "@lib/data/brand"
import { HttpTypes } from "@medusajs/types"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { useInfiniteProducts } from "@lib/hooks/use-infinite-products"
import { useFilterParams } from "@lib/hooks/use-filter-params"
import CatalogFilterBar from "@modules/store/components/catalog-filter-bar"
import ProductPreview from "@modules/products/components/product-preview"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import InfiniteScrollSentinel from "@modules/store/components/infinite-scroll-sentinel"

interface BrandStorefrontClientProps {
  brand: BrandDTO
  initialProducts: HttpTypes.StoreProduct[]
  initialCount: number
  categories?: HttpTypes.StoreProductCategory[]
  region: HttpTypes.StoreRegion
  countryCode: string
  sortBy?: SortOptions
  categoryId?: string
}

const EMPTY_CATEGORIES: HttpTypes.StoreProductCategory[] = []

export default function BrandStorefrontClient({
  brand,
  initialProducts,
  initialCount,
  categories = EMPTY_CATEGORIES,
  region,
  countryCode,
  sortBy = "created_at",
  categoryId,
}: BrandStorefrontClientProps) {
  const { filters } = useFilterParams()

  const queryParams = useMemo(() => {
    const params: Record<string, any> = {
      brand_id: brand.id,
    }
    if (categoryId) {
      params.category_id = [categoryId]
    }
    return params
  }, [brand.id, categoryId])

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

  const authorizedSellers = brand.sellers || []

  return (
    <div className="w-full font-sans">
      {/* Brand Header Banner */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 mb-8 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-sand-50 p-3 flex items-center justify-center border border-stone-200 overflow-hidden flex-shrink-0">
            {brand.logo ? (
              <img
                src={brand.logo}
                alt={brand.name}
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <span className="font-serif font-bold text-3xl text-stone-500">
                {brand.name.slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>

          <div className="flex-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2.5 flex-wrap mb-1">
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
                {brand.name}
              </h1>
              <span className="text-[11px] font-semibold text-forest-700 bg-forest-50 px-2.5 py-0.5 rounded-full border border-forest-700/20">
                Authorized Label
              </span>
            </div>
            {brand.description && (
              <p className="text-xs sm:text-sm text-stone-600 mt-2 max-w-2xl leading-relaxed">
                {brand.description}
              </p>
            )}
            {brand.website_url && (
              <div className="mt-3 text-xs text-stone-500">
                Official Website:{" "}
                <a
                  href={brand.website_url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-charcoal-900 hover:text-terracotta-600 underline"
                >
                  {brand.website_url}
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Authorized Wholesale Suppliers */}
      {authorizedSellers.length > 0 && (
        <div className="mb-8">
          <h2 className="font-serif text-lg font-bold text-charcoal-900 mb-3">
            Authorized Wholesale Sellers for {brand.name}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {authorizedSellers.map((seller) => (
              <LocalizedClientLink
                key={seller.id}
                href={`/sellers/${seller.handle}`}
                className="border border-stone-200 rounded-xl p-3.5 flex items-center gap-x-3.5 hover:border-charcoal-900 transition bg-white"
              >
                <div className="w-10 h-10 rounded-full bg-sand-100 flex items-center justify-center font-bold text-xs text-charcoal-900 overflow-hidden border border-stone-200 flex-shrink-0">
                  {seller.logo ? (
                    <img src={seller.logo} alt={seller.name} className="w-full h-full object-cover" />
                  ) : (
                    seller.name.slice(0, 2).toUpperCase()
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-charcoal-900 truncate">{seller.name}</p>
                  <p className="text-[11px] text-terracotta-600 font-medium">View Wholesale Catalog &rarr;</p>
                </div>
              </LocalizedClientLink>
            ))}
          </div>
        </div>
      )}

      {/* Filter and Sort Bar */}
      <CatalogFilterBar
        categories={categories}
        totalCount={totalCount}
        showCategoryFilter={categories.length > 0}
        showBrandFilter={false}
      />

      {/* Products Grid */}
      {displayedProducts.length === 0 ? (
        <div className="text-center py-20 bg-sand-50 rounded-2xl border border-stone-200">
          <h3 className="font-serif text-lg font-bold text-charcoal-900 mb-1">
            No products available
          </h3>
          <p className="text-xs text-stone-500">
            No wholesale products currently match your active filters for this brand.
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
