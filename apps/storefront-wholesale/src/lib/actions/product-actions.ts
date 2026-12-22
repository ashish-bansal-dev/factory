"use server"

import { listProducts, ProductQueryParams } from "@lib/data/products"
import { sortProducts } from "@lib/util/sort-products"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { HttpTypes } from "@medusajs/types"

export async function fetchProductsPage({
  pageParam = 1,
  queryParams,
  countryCode,
  sortBy = "created_at",
}: {
  pageParam?: number
  queryParams?: ProductQueryParams
  countryCode: string
  sortBy?: SortOptions
}): Promise<{
  products: HttpTypes.StoreProduct[]
  count: number
  nextPage: number | null
}> {
  const effectiveQueryParams: ProductQueryParams = {
    ...queryParams,
    ...(sortBy === "created_at" && !queryParams?.order
      ? { order: "-created_at" }
      : {}),
  }

  const { response, nextPage } = await listProducts({
    pageParam,
    queryParams: effectiveQueryParams,
    countryCode,
  })

  const sorted = sortProducts(response.products, sortBy)

  return {
    products: sorted,
    count: response.count,
    nextPage,
  }
}
