"use client"

import { useCallback, useEffect, useRef, useState, useTransition } from "react"

const PAGE_SIZE = 24

interface UseInfiniteItemsOptions<T> {
  initialItems: T[]
  initialCount: number
  fetchFn: (params: { limit: number; offset: number; q?: string }) => Promise<{ items: T[]; count: number }>
  searchQuery?: string
  idKey?: keyof T
}

export function useInfiniteItems<T extends Record<string, any>>({
  initialItems,
  initialCount,
  fetchFn,
  searchQuery,
  idKey = "id" as keyof T,
}: UseInfiniteItemsOptions<T>) {
  const [items, setItems] = useState<T[]>(initialItems)
  const [offset, setOffset] = useState<number>(initialItems.length)
  const [hasMore, setHasMore] = useState<boolean>(initialItems.length < initialCount)
  const [isPending, startTransition] = useTransition()
  const observerRef = useRef<IntersectionObserver | null>(null)

  useEffect(() => {
    setItems(initialItems)
    setOffset(initialItems.length)
    setHasMore(initialItems.length < initialCount)
  }, [initialItems, initialCount])

  const loadMore = useCallback(() => {
    if (isPending || !hasMore) return

    startTransition(async () => {
      try {
        const { items: newItems, count } = await fetchFn({
          limit: PAGE_SIZE,
          offset,
          q: searchQuery,
        })

        if (!newItems || newItems.length === 0) {
          setHasMore(false)
          return
        }

        setItems((prev) => {
          const existingIds = new Set(prev.map((i) => i[idKey]))
          const filteredNew = newItems.filter((i) => !existingIds.has(i[idKey]))
          const combined = [...prev, ...filteredNew]
          if (combined.length >= count) {
            setHasMore(false)
          }
          return combined
        })
        setOffset((prev) => prev + newItems.length)
      } catch (err) {
        console.error("Failed to load more items:", err)
      }
    })
  }, [isPending, hasMore, offset, fetchFn, searchQuery, idKey])

  const sentinelRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (observerRef.current) {
        observerRef.current.disconnect()
      }
      if (!node) return

      observerRef.current = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting && hasMore && !isPending) {
            loadMore()
          }
        },
        { rootMargin: "300px" }
      )
      observerRef.current.observe(node)
    },
    [hasMore, isPending, loadMore]
  )

  return {
    items,
    hasMore,
    isLoading: isPending,
    loadMore,
    sentinelRef,
    totalCount: initialCount,
  }
}
