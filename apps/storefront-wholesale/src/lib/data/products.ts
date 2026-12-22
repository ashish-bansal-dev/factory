"use server"

import { sdk } from "@lib/config"
import { sortProducts } from "@lib/util/sort-products"
import { HttpTypes } from "@medusajs/types"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { headers as nextHeaders } from "next/headers"
import { getAuthHeaders, getCacheOptions } from "./cookies"
import { getRegion, retrieveRegion } from "./regions"
import { getSellerByHandle } from "./seller"

export type ProductQueryParams = HttpTypes.FindParams &
  HttpTypes.StoreProductListParams & {
    seller_id?: string
    brand_id?: string
  }

export const listProducts = async ({
  pageParam = 1,
  queryParams,
  countryCode,
  regionId,
}: {
  pageParam?: number
  queryParams?: ProductQueryParams
  countryCode?: string
  regionId?: string
}): Promise<{
  response: { products: HttpTypes.StoreProduct[]; count: number }
  nextPage: number | null
  queryParams?: ProductQueryParams
}> => {
  if (!countryCode && !regionId) {
    throw new Error("Country code or region ID is required")
  }

  const limit = queryParams?.limit || 12
  const normalizedPage = Math.max(pageParam, 1)
  const offset = normalizedPage === 1 ? 0 : (normalizedPage - 1) * limit

  let region: HttpTypes.StoreRegion | undefined | null

  if (countryCode) {
    region = await getRegion(countryCode)
  } else {
    region = await retrieveRegion(regionId!)
  }

  if (!region) {
    return {
      response: { products: [], count: 0 },
      nextPage: null,
    }
  }

  let isTenant = false
  let tenantHandle: string | null = null
  try {
    const headersList = await nextHeaders()
    isTenant = headersList.get("x-is-tenant") === "true"
    tenantHandle = headersList.get("x-tenant-handle")
  } catch {}

  const effectiveQueryParams: ProductQueryParams = {
    limit,
    offset,
    order: "-created_at",
    region_id: region?.id,
    fields:
      "*variants.calculated_price,+variants.inventory_quantity,*variants.images,+metadata,+tags,",
    ...queryParams,
  }

  if (
    Array.isArray(effectiveQueryParams.category_id) &&
    effectiveQueryParams.category_id.length === 1
  ) {
    effectiveQueryParams.category_id = effectiveQueryParams.category_id[0]
  }

  const headers: Record<string, string> = {
    ...(await getAuthHeaders()),
    "x-channel": "wholesale",
  }

  if (isTenant && tenantHandle) {
    headers["x-tenant-handle"] = tenantHandle
    if (!effectiveQueryParams.seller_id) {
      const seller = await getSellerByHandle(tenantHandle).catch(() => null)
      if (seller) {
        effectiveQueryParams.seller_id = seller.id
        headers["x-seller-id"] = seller.id
      }
    } else {
      headers["x-seller-id"] = effectiveQueryParams.seller_id
    }
  } else if (effectiveQueryParams.seller_id) {
    headers["x-seller-id"] = effectiveQueryParams.seller_id
  }


  const next = {
    ...(await getCacheOptions("products")),
  }

  return sdk.client
    .fetch<{ products: HttpTypes.StoreProduct[]; count: number }>(
      `/store/products`,
      {
        method: "GET",
        query: effectiveQueryParams,
        headers,
        next,
        cache: "force-cache",
      }
    )
    .then(({ products, count }) => {
      const nextPage = count > offset + limit ? pageParam + 1 : null

      return {
        response: {
          products,
          count,
        },
        nextPage: nextPage,
        queryParams: effectiveQueryParams,
      }
    })
}

/**
 * This will fetch 100 products to the Next.js cache and sort them based on the sortBy parameter.
 * It will then return the paginated products based on the page and limit parameters.
 */
export const listProductsWithSort = async ({
  page = 0,
  queryParams,
  sortBy = "created_at",
  countryCode,
}: {
  page?: number
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductParams
  sortBy?: SortOptions
  countryCode: string
}): Promise<{
  response: { products: HttpTypes.StoreProduct[]; count: number }
  nextPage: number | null
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductParams
}> => {
  const limit = queryParams?.limit || 12

  const {
    response: { products, count },
  } = await listProducts({
    pageParam: 0,
    queryParams: {
      ...queryParams,
      limit: 100,
    },
    countryCode,
  })

  const sortedProducts = sortProducts(products, sortBy)

  const pageParam = (page - 1) * limit

  const nextPage = count > pageParam + limit ? pageParam + limit : null

  const paginatedProducts = sortedProducts.slice(pageParam, pageParam + limit)

  return {
    response: {
      products: paginatedProducts,
      count,
    },
    nextPage,
    queryParams,
  }
}
