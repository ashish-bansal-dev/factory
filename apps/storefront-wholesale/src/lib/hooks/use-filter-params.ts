"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useMemo, useTransition } from "react"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"

export interface FilterState {
  sortBy: SortOptions
  categoryId?: string
  brandId?: string
  q?: string
  margin?: string
}

export function useFilterParams() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const filters = useMemo<FilterState>(() => {
    return {
      sortBy: (searchParams.get("sortBy") as SortOptions) || "created_at",
      categoryId: searchParams.get("category") || undefined,
      brandId: searchParams.get("brand") || undefined,
      q: searchParams.get("q") || undefined,
      margin: searchParams.get("margin") || undefined,
    }
  }, [searchParams])

  const setFilter = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams)
      if (value) {
        params.set(key, value)
      } else {
        params.delete(key)
      }
      // Reset page param when filters change
      params.delete("page")
      startTransition(() => {
        router.push(`${pathname}?${params.toString()}`, { scroll: false })
      })
    },
    [router, pathname, searchParams]
  )

  const setMultipleFilters = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams)
      Object.entries(updates).forEach(([key, value]) => {
        if (value) {
          params.set(key, value)
        } else {
          params.delete(key)
        }
      })
      params.delete("page")
      startTransition(() => {
        router.push(`${pathname}?${params.toString()}`, { scroll: false })
      })
    },
    [router, pathname, searchParams]
  )

  const clearAllFilters = useCallback(() => {
    startTransition(() => {
      router.push(pathname, { scroll: false })
    })
  }, [router, pathname])

  return {
    filters,
    setFilter,
    setMultipleFilters,
    clearAllFilters,
    isFiltering: isPending,
  }
}
