"use client"

import React, { useMemo, useState } from "react"
import { BrandDTO } from "@lib/data/brand"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useInfiniteItems } from "@lib/hooks/use-infinite-items"
import { fetchBrandsPage } from "@lib/actions/brand-actions"
import InfiniteScrollSentinel from "@modules/store/components/infinite-scroll-sentinel"

interface BrandsPageClientProps {
  initialBrands: BrandDTO[]
  initialCount: number
  initialQuery?: string
}

type BrandSortOption = "name_asc" | "name_desc" | "newest"

export default function BrandsPageClient({
  initialBrands,
  initialCount,
  initialQuery = "",
}: BrandsPageClientProps) {
  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [activeSort, setActiveSort] = useState<BrandSortOption>("name_asc")
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null)

  const {
    items: brands,
    hasMore,
    isLoading,
    loadMore,
    sentinelRef,
    totalCount,
  } = useInfiniteItems<BrandDTO>({
    initialItems: initialBrands,
    initialCount,
    fetchFn: fetchBrandsPage,
    searchQuery: searchQuery || undefined,
  })

  // Filter & Sort brands
  const displayedBrands = useMemo(() => {
    let result = [...brands]

    // Search query filter (client-side active filtering over loaded items)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      result = result.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.description?.toLowerCase().includes(q)
      )
    }

    // Alphabet filter
    if (selectedLetter) {
      result = result.filter((b) =>
        b.name.toUpperCase().startsWith(selectedLetter)
      )
    }

    // Sorting
    result.sort((a, b) => {
      if (activeSort === "name_asc") {
        return a.name.localeCompare(b.name)
      }
      if (activeSort === "name_desc") {
        return b.name.localeCompare(a.name)
      }
      if (activeSort === "newest") {
        const timeA = a.created_at ? new Date(a.created_at).getTime() : 0
        const timeB = b.created_at ? new Date(b.created_at).getTime() : 0
        return timeB - timeA
      }
      return 0
    })

    return result
  }, [brands, searchQuery, selectedLetter, activeSort])

  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")

  return (
    <div className="w-full font-sans">
      {/* Controls Bar: Search + Sort */}
      <div className="sticky top-[4rem] z-20 bg-white/95 backdrop-blur-md border-y border-stone-200 py-3.5 px-4 sm:px-6 -mx-4 sm:-mx-6 mb-6">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search input */}
          <div className="relative flex-1 max-w-md">
            <input
              type="search"
              aria-label="Search brands by name or category"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search brands by name or category..."
              className="w-full pl-9 pr-4 py-2 text-xs border border-stone-200 rounded-full bg-sand-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-charcoal-900 transition"
            />
            <svg
              className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>

          {/* Sort Selector */}
          <div className="flex items-center justify-between sm:justify-end gap-3">
            <span className="text-xs font-semibold text-charcoal-900">
              {displayedBrands.length} {displayedBrands.length === 1 ? "Brand" : "Brands"}
            </span>

            <select
              aria-label="Sort brands"
              value={activeSort}
              onChange={(e) => setActiveSort(e.target.value as BrandSortOption)}
              className="text-xs font-medium text-charcoal-900 bg-sand-50 hover:bg-sand-100 border border-stone-200 rounded-full px-3.5 py-1.5 transition cursor-pointer focus:outline-none focus:ring-1 focus:ring-charcoal-900"
            >
              <option value="name_asc">Name: A &rarr; Z</option>
              <option value="name_desc">Name: Z &rarr; A</option>
              <option value="newest">Newest Brands</option>
            </select>
          </div>
        </div>

        {/* Alphabet Quick Filter Rail */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pt-3 mt-1 border-t border-stone-100">
          <button
            type="button"
            onClick={() => setSelectedLetter(null)}
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition ${
              selectedLetter === null
                ? "bg-charcoal-900 text-white"
                : "text-stone-500 hover:text-charcoal-900 bg-sand-50"
            }`}
          >
            All
          </button>
          {alphabet.map((letter) => (
            <button
              key={letter}
              type="button"
              onClick={() => setSelectedLetter(selectedLetter === letter ? null : letter)}
              className={`w-6 h-6 rounded-full text-[11px] font-semibold flex items-center justify-center transition flex-shrink-0 ${
                selectedLetter === letter
                  ? "bg-charcoal-900 text-white shadow-xs"
                  : "text-stone-500 hover:text-charcoal-900 hover:bg-sand-100"
              }`}
            >
              {letter}
            </button>
          ))}
        </div>
      </div>

      {/* Brands Grid */}
      {displayedBrands.length === 0 ? (
        <div className="text-center py-20 bg-sand-50 rounded-2xl border border-stone-200">
          <h3 className="font-serif text-lg font-bold text-charcoal-900 mb-1">
            No brands found
          </h3>
          <p className="text-xs text-stone-500">
            Try adjusting your search query or alphabet filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
          {displayedBrands.map((brand) => (
            <LocalizedClientLink
              key={brand.id}
              href={`/brands/${brand.handle}`}
              className="group border border-stone-200 rounded-2xl p-5 flex flex-col items-center text-center hover:border-charcoal-900 hover:shadow-md transition bg-white"
            >
              <div className="w-20 h-20 rounded-2xl bg-sand-50 flex items-center justify-center mb-4 overflow-hidden p-2 border border-stone-100 group-hover:scale-105 transition-transform">
                {brand.logo ? (
                  <img
                    src={brand.logo}
                    alt={brand.name}
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <span className="font-serif font-bold text-xl text-stone-600">
                    {brand.name.slice(0, 2).toUpperCase()}
                  </span>
                )}
              </div>
              <h3 className="font-serif text-sm sm:text-base font-bold text-charcoal-900 group-hover:text-terracotta-600 transition line-clamp-1 mb-1">
                {brand.name}
              </h3>
              {brand.description ? (
                <p className="text-[11px] text-stone-500 line-clamp-2 leading-relaxed">
                  {brand.description}
                </p>
              ) : (
                <span className="text-[10px] text-stone-400 uppercase tracking-wider font-semibold">
                  Wholesale Line
                </span>
              )}
            </LocalizedClientLink>
          ))}
        </div>
      )}

      {/* Infinite Scroll Sentinel */}
      <InfiniteScrollSentinel
        sentinelRef={sentinelRef}
        hasMore={hasMore}
        isLoading={isLoading}
        loadMore={loadMore}
        currentCount={displayedBrands.length}
        totalCount={totalCount}
      />
    </div>
  )
}
