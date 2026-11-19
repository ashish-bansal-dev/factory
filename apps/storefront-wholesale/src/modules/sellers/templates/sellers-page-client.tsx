"use client"

import React, { useMemo, useState } from "react"
import { SellerDTO } from "@lib/data/seller"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useInfiniteItems } from "@lib/hooks/use-infinite-items"
import { fetchSellersPage } from "@lib/actions/seller-actions"
import InfiniteScrollSentinel from "@modules/store/components/infinite-scroll-sentinel"

interface SellersPageClientProps {
  initialSellers: SellerDTO[]
  initialCount: number
  initialQuery?: string
}

type SellerSortOption = "verified_first" | "name_asc" | "name_desc" | "newest"

export default function SellersPageClient({
  initialSellers,
  initialCount,
  initialQuery = "",
}: SellersPageClientProps) {
  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [activeSort, setActiveSort] = useState<SellerSortOption>("verified_first")
  const [onlyVerified, setOnlyVerified] = useState(false)

  const {
    items: sellers,
    hasMore,
    isLoading,
    loadMore,
    sentinelRef,
    totalCount,
  } = useInfiniteItems<SellerDTO>({
    initialItems: initialSellers,
    initialCount,
    fetchFn: fetchSellersPage,
    searchQuery: searchQuery || undefined,
  })

  // Filter & Sort sellers
  const displayedSellers = useMemo(() => {
    let result = [...sellers]

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.description?.toLowerCase().includes(q) ||
          s.handle.toLowerCase().includes(q)
      )
    }

    if (onlyVerified) {
      result = result.filter((s) => s.is_premium)
    }

    result.sort((a, b) => {
      if (activeSort === "verified_first") {
        if (Boolean(a.is_premium) !== Boolean(b.is_premium)) {
          return a.is_premium ? -1 : 1
        }
        return a.name.localeCompare(b.name)
      }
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
  }, [sellers, searchQuery, onlyVerified, activeSort])

  return (
    <div className="w-full font-sans">
      {/* Controls Bar: Search + Filter + Sort */}
      <div className="sticky top-[4rem] z-20 bg-white/95 backdrop-blur-md border-y border-stone-200 py-3.5 px-4 sm:px-6 -mx-4 sm:-mx-6 mb-8">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search input */}
          <div className="relative flex-1 max-w-md">
            <input
              type="search"
              aria-label="Search manufacturers and distributors"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search manufacturers and distributors..."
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

          {/* Filters & Sort */}
          <div className="flex items-center justify-between sm:justify-end gap-3 flex-wrap">
            <button
              type="button"
              onClick={() => setOnlyVerified((v) => !v)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                onlyVerified
                  ? "bg-forest-700 text-white border-forest-700 shadow-xs"
                  : "bg-sand-50 text-stone-700 border-stone-200 hover:border-stone-300"
              }`}
            >
              Verified Only {onlyVerified && "✓"}
            </button>

            <span className="text-xs font-semibold text-charcoal-900">
              {displayedSellers.length} {displayedSellers.length === 1 ? "Supplier" : "Suppliers"}
            </span>

            <select
              aria-label="Sort suppliers"
              value={activeSort}
              onChange={(e) => setActiveSort(e.target.value as SellerSortOption)}
              className="text-xs font-medium text-charcoal-900 bg-sand-50 hover:bg-sand-100 border border-stone-200 rounded-full px-3.5 py-1.5 transition cursor-pointer focus:outline-none focus:ring-1 focus:ring-charcoal-900"
            >
              <option value="verified_first">Verified First</option>
              <option value="name_asc">Name: A &rarr; Z</option>
              <option value="name_desc">Name: Z &rarr; A</option>
              <option value="newest">Newest Suppliers</option>
            </select>
          </div>
        </div>
      </div>

      {/* Sellers Grid */}
      {displayedSellers.length === 0 ? (
        <div className="text-center py-20 bg-sand-50 rounded-2xl border border-stone-200">
          <h3 className="font-serif text-lg font-bold text-charcoal-900 mb-1">
            No suppliers found
          </h3>
          <p className="text-xs text-stone-500">
            Try adjusting your search query or removing the verified filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedSellers.map((seller) => (
            <div
              key={seller.id}
              className="border border-stone-200 rounded-2xl overflow-hidden hover:border-charcoal-900 hover:shadow-md transition-all duration-200 flex flex-col justify-between bg-white group"
            >
              <div>
                {/* Banner */}
                <div className="h-28 bg-sand-100 relative overflow-hidden">
                  {seller.banner && (
                    <img
                      src={seller.banner}
                      alt={seller.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )}
                  {seller.is_premium && (
                    <div className="absolute top-3 right-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-forest-800 bg-white/95 backdrop-blur px-2.5 py-1 rounded-full border border-forest-700/20 shadow-xs flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-forest-700" />
                        Verified Factory
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-6 pt-0">
                  {/* Logo + Name */}
                  <div className="flex items-center gap-x-3.5 mb-3">
                    <div className="w-14 h-14 rounded-2xl border-2 border-white -mt-7 bg-sand-50 shadow-md overflow-hidden flex items-center justify-center font-serif font-bold text-base text-charcoal-900 flex-shrink-0">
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
                    <div className="min-w-0 pt-2">
                      <h3 className="font-serif text-base font-bold text-charcoal-900 group-hover:text-terracotta-600 transition truncate">
                        {seller.name}
                      </h3>
                      <span className="text-xs text-stone-400">
                        @{seller.handle}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-stone-600 line-clamp-3 leading-relaxed mb-4">
                    {seller.description || "Direct Indian apparel manufacturer specializing in bulk B2B supply."}
                  </p>
                </div>
              </div>

              <div className="p-6 pt-3 border-t border-stone-100 flex items-center justify-between mt-auto bg-sand-50/50">
                <span className="text-[11px] text-stone-500 font-medium">
                  {seller.handle}.factorytribe.com
                </span>
                <LocalizedClientLink
                  href={`/sellers/${seller.handle}`}
                  className="text-xs font-semibold text-charcoal-900 group-hover:text-terracotta-600 flex items-center gap-1 transition"
                >
                  <span>Wholesale Showroom</span>
                  <span>&rarr;</span>
                </LocalizedClientLink>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Infinite Scroll Sentinel */}
      <InfiniteScrollSentinel
        sentinelRef={sentinelRef}
        hasMore={hasMore}
        isLoading={isLoading}
        loadMore={loadMore}
        currentCount={displayedSellers.length}
        totalCount={totalCount}
      />
    </div>
  )
}
