"use client"

import { useCallback, useEffect, useRef, useState, useTransition } from "react"
import { HttpTypes } from "@medusajs/types"
import { ProductQueryParams } from "@lib/data/products"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { fetchProductsPage } from "@lib/actions/product-actions"

const PAGE_SIZE = 24

interface UseInfiniteProductsOptions {
  countryCode: string
  initialProducts: HttpTypes.StoreProduct[]
  initialCount: number
  queryParams?: Partial<ProductQueryParams>
  sortBy?: SortOptions
}

interface UseInfiniteProductsReturn {
  products: HttpTypes.StoreProduct[]
  hasMore: boolean
  isLoading: boolean
  loadMore: () => void
  sentinelRef: (node: HTMLDivElement | null) => void
  totalCount: number
}

export function useInfiniteProducts({
  countryCode,
  initialProducts,
  initialCount,
  queryParams = {},
  sortBy = "created_at",
}: UseInfiniteProductsOptions): UseInfiniteProductsReturn {
  const [products, setProducts] = useState<HttpTypes.StoreProduct[]>(initialProducts)
  const [page, setPage] = useState<number>(1)
  const [hasMore, setHasMore] = useState<boolean>(initialProducts.length < initialCount)
  const [isPending, startTransition] = useTransition()
  const observerRef = useRef<IntersectionObserver | null>(null)

  // Reset when initialProducts or initialCount change (e.g. filters updated)
  useEffect(() => {
    setProducts(initialProducts)
    setPage(1)
    setHasMore(initialProducts.length < initialCount)
  }, [initialProducts, initialCount])

  const loadMore = useCallback(() => {
    if (isPending || !hasMore) return

    const nextPage = page + 1
    startTransition(async () => {
      try {
        const { products: newProducts, count } = await fetchProductsPage({
          pageParam: nextPage,
          queryParams: {
            ...queryParams,
            limit: PAGE_SIZE,
          },
          countryCode,
          sortBy,
        })

        if (!newProducts || newProducts.length === 0) {
          setHasMore(false)
          return
        }

        setProducts((prev) => {
          const existingIds = new Set(prev.map((p) => p.id))
          const filteredNew = newProducts.filter((p) => !existingIds.has(p.id))
          const combined = [...prev, ...filteredNew]
          if (combined.length >= count) {
            setHasMore(false)
          }
          return combined
        })
        setPage(nextPage)
      } catch (err) {
        console.error("Failed to load more products:", err)
      }
    })
  }, [isPending, hasMore, page, queryParams, countryCode, sortBy])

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
    products,
    hasMore,
    isLoading: isPending,
    loadMore,
    sentinelRef,
    totalCount: initialCount,
  }
}
