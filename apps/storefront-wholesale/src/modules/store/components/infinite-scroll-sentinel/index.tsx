"use client"

import React from "react"

interface InfiniteScrollSentinelProps {
  sentinelRef: (node: HTMLDivElement | null) => void
  hasMore: boolean
  isLoading: boolean
  loadMore: () => void
  currentCount?: number
  totalCount?: number
}

export default function InfiniteScrollSentinel({
  sentinelRef,
  hasMore,
  isLoading,
  loadMore,
  currentCount,
  totalCount,
}: InfiniteScrollSentinelProps) {
  if (!hasMore && !isLoading) {
    if (totalCount !== undefined && totalCount > 0) {
      return (
        <div className="w-full flex flex-col items-center justify-center py-12 text-center">
          <div className="h-px w-24 bg-stone-200 mb-3" />
          <p className="text-xs text-stone-400 font-sans">
            You&apos;ve viewed all {totalCount} items
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="w-full flex flex-col items-center justify-center py-8 font-sans">
      {/* Invisible sentinel observed by IntersectionObserver */}
      <div ref={sentinelRef} className="h-2 w-full opacity-0 pointer-events-none" aria-hidden="true" />

      {isLoading ? (
        <div className="flex items-center gap-2.5 py-4 px-6 rounded-full bg-sand-100 text-charcoal-900 text-xs font-medium shadow-xs">
          <span className="w-4 h-4 border-2 border-stone-300 border-t-charcoal-900 rounded-full animate-spin" />
          <span>Loading more items...</span>
        </div>
      ) : hasMore ? (
        <div className="flex flex-col items-center gap-2">
          {currentCount !== undefined && totalCount !== undefined && (
            <span className="text-[11px] text-stone-500">
              Showing {currentCount} of {totalCount}
            </span>
          )}
          <button
            type="button"
            onClick={loadMore}
            className="px-6 py-2.5 bg-white hover:bg-sand-50 text-charcoal-900 border border-stone-300 hover:border-charcoal-900 rounded-full text-xs font-semibold transition shadow-xs flex items-center gap-1.5"
          >
            <span>Load More Items</span>
            <span aria-hidden="true">&darr;</span>
          </button>
        </div>
      ) : null}
    </div>
  )
}
