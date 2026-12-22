import { headers as nextHeaders } from "next/headers"

import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { getSellerByHandle } from "@lib/data/seller"
import { getRegion } from "@lib/data/regions"
import { listCategories } from "@lib/data/categories"
import { listBrands } from "@lib/data/brand"
import { listProducts, ProductQueryParams } from "@lib/data/products"
import { sortProducts } from "@lib/util/sort-products"
import CatalogPageClient from "./catalog-page-client"

const StoreTemplate = async ({
  sortBy,
  categoryId,
  brandId,
  countryCode,
}: {
  sortBy?: SortOptions
  categoryId?: string
  brandId?: string
  countryCode: string
}) => {
  const sort = sortBy || "created_at"

  let sellerName = ""
  try {
    const headersList = await nextHeaders()
    const isTenant = headersList.get("x-is-tenant") === "true"
    const tenantHandle = headersList.get("x-tenant-handle")
    if (isTenant && tenantHandle) {
      const seller = await getSellerByHandle(tenantHandle).catch(() => null)
      if (seller) {
        sellerName = seller.name
      }
    }
  } catch {}

  const pageTitle = sellerName
    ? `${sellerName} Wholesale Showroom`
    : "FactoryTribe Wholesale Catalog"

  const region = await getRegion(countryCode)
  if (!region) {
    return null
  }

  const [categories, { brands }] = await Promise.all([
    listCategories({ limit: 100 }).catch(() => []),
    listBrands({ limit: 100 }).catch(() => ({ brands: [] })),
  ])

  const queryParams: ProductQueryParams = {
    limit: 24,
    ...(sort === "created_at" ? { order: "-created_at" } : {}),
  }

  if (categoryId) {
    queryParams.category_id = [categoryId]
  }

  if (brandId) {
    queryParams.brand_id = brandId
  }

  const { response } = await listProducts({
    pageParam: 1,
    queryParams,
    countryCode,
  })

  const sortedInitialProducts = sortProducts(response.products, sort)

  return (
    <div
      className="flex flex-col py-8 content-container font-sans"
      data-testid="category-container"
    >
      <div className="w-full">
        {/* Editorial Page Header */}
        <div className="mb-6 pb-4 border-b border-stone-200">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-terracotta-600 bg-terracotta-50 px-2.5 py-0.5 rounded-full border border-terracotta-100">
              Direct Wholesale
            </span>
            <span className="text-xs text-stone-400">•</span>
            <span className="text-xs text-stone-500 font-medium">B2B Pack Orders Only</span>
          </div>
          <h1
            className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-900 tracking-tight"
            data-testid="store-page-title"
          >
            {pageTitle}
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1 max-w-2xl leading-relaxed">
            Verified Indian apparel manufacturers • Net wholesale pack pricing • Fast Pan-India dispatch
          </p>
        </div>

        {/* Client-Driven Infinite Scroll & Faceted Filters */}
        <CatalogPageClient
          initialProducts={sortedInitialProducts}
          initialCount={response.count}
          categories={categories}
          brands={brands}
          region={region}
          countryCode={countryCode}
          sortBy={sort}
          categoryId={categoryId}
          brandId={brandId}
        />
      </div>
    </div>
  )
}

export default StoreTemplate
