"use client"

import React, { useMemo } from "react"
import { SellerDTO } from "@lib/data/seller"
import { HttpTypes } from "@medusajs/types"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { useInfiniteProducts } from "@lib/hooks/use-infinite-products"
import { useFilterParams } from "@lib/hooks/use-filter-params"
import CatalogFilterBar from "@modules/store/components/catalog-filter-bar"
import ProductPreview from "@modules/products/components/product-preview"
import InfiniteScrollSentinel from "@modules/store/components/infinite-scroll-sentinel"

interface SellerStorefrontClientProps {
  seller: SellerDTO
  initialProducts: HttpTypes.StoreProduct[]
  initialCount: number
  categories?: HttpTypes.StoreProductCategory[]
  region: HttpTypes.StoreRegion
  countryCode: string
  sortBy?: SortOptions
  categoryId?: string
}

const EMPTY_CATEGORIES: HttpTypes.StoreProductCategory[] = []

export default function SellerStorefrontClient({
  seller,
  initialProducts,
  initialCount,
  categories = EMPTY_CATEGORIES,
  region,
  countryCode,
  sortBy = "created_at",
  categoryId,
}: SellerStorefrontClientProps) {
  const { filters } = useFilterParams()

  const queryParams = useMemo(() => {
    const params: Record<string, any> = {
      seller_id: seller.id,
    }
    if (categoryId) {
      params.category_id = [categoryId]
    }
    return params
  }, [seller.id, categoryId])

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

  // Optional client-side refinement for margin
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

  const whatsappMsg = encodeURIComponent(
    `Hello! I would like to inquire about bulk wholesale orders and manufacturing terms from ${seller.name} on FactoryTribe Wholesale.`
  )
  const targetPhone = (seller.phone || "919782077711").replace(/[^0-9]/g, "")
  const whatsappUrl = `https://wa.me/${targetPhone}?text=${whatsappMsg}`

  return (
    <div className="w-full font-sans">
      {/* Seller Hero Card */}
      <div className="rounded-2xl border border-stone-200 overflow-hidden bg-white mb-8 shadow-sm">
        <div className="h-44 sm:h-52 bg-sand-100 relative">
          {seller.banner && (
            <img
              src={seller.banner}
              alt={seller.name}
              className="w-full h-full object-cover"
            />
          )}
        </div>

        <div className="p-6 sm:p-8 pt-0 relative">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 -mt-12 mb-6">
            <div className="flex items-end gap-x-4">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-4 border-white bg-white shadow-md overflow-hidden flex items-center justify-center font-serif font-bold text-2xl text-charcoal-900 flex-shrink-0">
                {seller.logo ? (
                  <img
                    src={seller.logo}
                    alt={seller.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  seller.name.slice(0, 2).toUpperCase()
                )}
              </div>
              <div className="mb-1">
                <div className="flex items-center gap-x-2.5 flex-wrap">
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
                    {seller.name}
                  </h1>
                  {seller.is_premium && (
                    <span className="text-[11px] font-semibold text-forest-700 bg-forest-50 px-2.5 py-0.5 rounded-full border border-forest-700/20">
                      Verified Manufacturer
                    </span>
                  )}
                </div>
                <span className="text-xs text-stone-500">
                  Official FactoryTribe Wholesale Showroom
                </span>
              </div>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto px-6 py-2.5 bg-charcoal-900 text-white rounded-full text-xs font-semibold hover:bg-stone-800 transition shadow-xs text-center flex items-center justify-center gap-2"
            >
              <span>Inquire for Bulk Order on WhatsApp &rarr;</span>
            </a>
          </div>

          {seller.description && (
            <div className="max-w-3xl mb-4">
              <p className="text-sm text-stone-600 leading-relaxed">
                {seller.description}
              </p>
            </div>
          )}

          <div className="flex items-center gap-x-6 text-xs text-stone-500 border-t border-stone-100 pt-4 flex-wrap gap-y-2">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-forest-700 inline-block" />
              <span>GST Verified Indian Manufacturer</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-terracotta-600 inline-block" />
              <span>Net 60 Financing Eligible</span>
            </div>
            {seller.website_url && (
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-stone-400 inline-block" />
                <a
                  href={seller.website_url}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:underline text-stone-600"
                >
                  {seller.website_url}
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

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
            No products currently match your active filters for this supplier.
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
