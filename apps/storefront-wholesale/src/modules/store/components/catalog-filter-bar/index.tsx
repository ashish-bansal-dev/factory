"use client"

import React, { useState } from "react"
import { BrandDTO } from "@lib/data/brand"
import { HttpTypes } from "@medusajs/types"
import { useFilterParams } from "@lib/hooks/use-filter-params"
import { SortOptions } from "../refinement-list/sort-products"
import MobileFilterDrawer from "../mobile-filter-drawer"

interface CatalogFilterBarProps {
  categories?: HttpTypes.StoreProductCategory[]
  brands?: BrandDTO[]
  totalCount: number
  showCategoryFilter?: boolean
  showBrandFilter?: boolean
  className?: string
}

const SORT_OPTIONS: { value: SortOptions; label: string }[] = [
  { value: "created_at", label: "Latest Arrivals" },
  { value: "price_asc", label: "Price: Low → High" },
  { value: "price_desc", label: "Price: High → Low" },
]

const EMPTY_CATEGORIES: HttpTypes.StoreProductCategory[] = []
const EMPTY_BRANDS: BrandDTO[] = []

export default function CatalogFilterBar({
  categories = EMPTY_CATEGORIES,
  brands = EMPTY_BRANDS,
  totalCount,
  showCategoryFilter = true,
  showBrandFilter = true,
  className = "",
}: CatalogFilterBarProps) {
  const { filters, setFilter, clearAllFilters, isFiltering } = useFilterParams()
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)

  const hasActiveFilters = Boolean(
    filters.categoryId ||
      filters.brandId ||
      filters.margin ||
      filters.sortBy !== "created_at"
  )

  const activeCategory = categories.find((c) => c.id === filters.categoryId)
  const activeBrand = brands.find((b) => b.id === filters.brandId)

  return (
    <>
      <div
        className={`sticky top-[4rem] z-20 bg-white/95 backdrop-blur-md border-y border-stone-200 py-3 px-4 sm:px-6 -mx-4 sm:-mx-6 mb-8 font-sans ${className}`}
      >
        <div className="flex items-center justify-between gap-4">
          {/* Left: Summary & Desktop Filters */}
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-xs font-semibold text-charcoal-900 pr-1">
              {totalCount} {totalCount === 1 ? "Product" : "Products"}
            </span>

            {/* Desktop Sort Selector */}
            <div className="hidden sm:inline-flex items-center">
              <select
                aria-label="Sort products"
                value={filters.sortBy}
                onChange={(e) => setFilter("sortBy", e.target.value as SortOptions)}
                className="text-xs font-medium text-charcoal-900 bg-sand-50 hover:bg-sand-100 border border-stone-200 rounded-full px-3.5 py-1.5 transition cursor-pointer focus:outline-none focus:ring-1 focus:ring-charcoal-900"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Desktop Category Selector */}
            {showCategoryFilter && categories.length > 0 && (
              <div className="hidden md:inline-flex items-center">
                <select
                  aria-label="Filter by category"
                  value={filters.categoryId || ""}
                  onChange={(e) => setFilter("category", e.target.value || null)}
                  className={`text-xs font-medium border rounded-full px-3.5 py-1.5 transition cursor-pointer focus:outline-none focus:ring-1 focus:ring-charcoal-900 ${
                    filters.categoryId
                      ? "bg-charcoal-900 text-white border-charcoal-900"
                      : "bg-sand-50 hover:bg-sand-100 text-charcoal-900 border-stone-200"
                  }`}
                >
                  <option value="" className="text-charcoal-900 bg-white">
                    All Categories
                  </option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id} className="text-charcoal-900 bg-white">
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Desktop Brand Selector */}
            {showBrandFilter && brands.length > 0 && (
              <div className="hidden md:inline-flex items-center">
                <select
                  aria-label="Filter by brand"
                  value={filters.brandId || ""}
                  onChange={(e) => setFilter("brand", e.target.value || null)}
                  className={`text-xs font-medium border rounded-full px-3.5 py-1.5 transition cursor-pointer focus:outline-none focus:ring-1 focus:ring-charcoal-900 ${
                    filters.brandId
                      ? "bg-charcoal-900 text-white border-charcoal-900"
                      : "bg-sand-50 hover:bg-sand-100 text-charcoal-900 border-stone-200"
                  }`}
                >
                  <option value="" className="text-charcoal-900 bg-white">
                    All Brands
                  </option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id} className="text-charcoal-900 bg-white">
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Loading indicator during filter change */}
            {isFiltering && (
              <span className="w-3.5 h-3.5 border-2 border-stone-300 border-t-charcoal-900 rounded-full animate-spin inline-block ml-1" />
            )}
          </div>

          {/* Right: Mobile Trigger & Clear All */}
          <div className="flex items-center gap-2">
            {/* Mobile Filter Button */}
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-charcoal-900 text-white shadow-xs"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              <span>Filters {hasActiveFilters && "•"}</span>
            </button>

            {/* Clear All Filters Button */}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-semibold text-terracotta-600 hover:text-terracotta-700 transition"
              >
                Clear all
              </button>
            )}
          </div>
        </div>

        {/* Active Filter Badges */}
        {hasActiveFilters && (
          <div className="flex items-center gap-1.5 mt-2.5 flex-wrap pt-2 border-t border-stone-100">
            <span className="text-[11px] text-stone-500 mr-1">Active:</span>

            {activeCategory && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-sand-100 text-charcoal-900 border border-stone-200">
                <span>Cat: {activeCategory.name}</span>
                <button
                  type="button"
                  onClick={() => setFilter("category", null)}
                  className="hover:text-terracotta-600 font-bold ml-1"
                >
                  &times;
                </button>
              </span>
            )}

            {activeBrand && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-sand-100 text-charcoal-900 border border-stone-200">
                <span>Brand: {activeBrand.name}</span>
                <button
                  type="button"
                  onClick={() => setFilter("brand", null)}
                  className="hover:text-terracotta-600 font-bold ml-1"
                >
                  &times;
                </button>
              </span>
            )}

            {filters.margin && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-sand-100 text-charcoal-900 border border-stone-200">
                <span>Margin: {filters.margin}%+</span>
                <button
                  type="button"
                  onClick={() => setFilter("margin", null)}
                  className="hover:text-terracotta-600 font-bold ml-1"
                >
                  &times;
                </button>
              </span>
            )}

            {filters.sortBy !== "created_at" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-sand-100 text-charcoal-900 border border-stone-200">
                <span>
                  Sort: {SORT_OPTIONS.find((s) => s.value === filters.sortBy)?.label}
                </span>
                <button
                  type="button"
                  onClick={() => setFilter("sortBy", "created_at")}
                  className="hover:text-terracotta-600 font-bold ml-1"
                >
                  &times;
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      <MobileFilterDrawer
        isOpen={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        categories={categories}
        brands={brands}
        totalCount={totalCount}
        showCategoryFilter={showCategoryFilter}
        showBrandFilter={showBrandFilter}
      />
    </>
  )
}
