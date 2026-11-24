import { Metadata } from "next"
import { headers } from "next/headers"

import FeaturedProducts from "@modules/home/components/featured-products"
import Hero from "@modules/home/components/hero"
import LatestProducts from "@modules/home/components/trending-products"
import WholesaleDiscovery from "@modules/home/components/wholesale-discovery"
import { listCollections } from "@lib/data/collections"
import { getRegion } from "@lib/data/regions"
import { getTenantSeller } from "@lib/data/seller"
import { listBrands } from "@lib/data/brand"
import { listCategories } from "@lib/data/categories"
import { listProducts } from "@lib/data/products"
import { sortProducts } from "@lib/util/sort-products"
import SellerStorefrontClient from "@modules/sellers/templates/seller-storefront-client"

export const metadata: Metadata = {
  title: "Wholesale B2B Marketplace & Supplier Direct Hub",
  description:
    "Direct wholesale B2B marketplace connecting verified suppliers, manufacturers, and buyers.",
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params
  const { countryCode } = params

  const region = await getRegion(countryCode)
  if (!region) {
    return null
  }

  const headersList = await headers()
  const isTenant = headersList.get("x-is-tenant") === "true"
  const tenantHandle = headersList.get("x-tenant-handle")
  const customDomain = headersList.get("x-custom-domain")

  // --- TENANT SUBDOMAIN / CUSTOM DOMAIN MODE ---
  if (isTenant) {
    const seller = await getTenantSeller(tenantHandle, customDomain)

    if (seller) {
      const [categories, { response }] = await Promise.all([
        listCategories({ limit: 100 }).catch(() => []),
        listProducts({
          countryCode,
          pageParam: 1,
          queryParams: {
            seller_id: seller.id,
            limit: 24,
          },
        }),
      ])

      return (
        <div className="content-container py-8">
          <SellerStorefrontClient
            seller={seller}
            initialProducts={response.products}
            initialCount={response.count}
            categories={categories}
            region={region}
            countryCode={countryCode}
          />
        </div>
      )
    }
  }

  // --- CENTRAL MARKETPLACE HUB MODE ---
  const [{ collections }, { brands }, { response: productResponse }] =
    await Promise.all([
      listCollections({ fields: "id, handle, title" }).catch(() => ({
        collections: [],
      })),
      listBrands({ limit: 8 }).catch(() => ({ brands: [] })),
      listProducts({
        countryCode,
        pageParam: 1,
        queryParams: { limit: 8, order: "-created_at" },
      }).catch(() => ({ response: { products: [], count: 0 } })),
    ])

  const latestProducts = sortProducts(
    productResponse.products || [],
    "created_at"
  )

  return (
    <div className="bg-linen">
      <Hero products={latestProducts} brands={brands} />

      <div className="content-container">
        <WholesaleDiscovery brands={brands} />
        <LatestProducts products={latestProducts} region={region} />
      </div>

      {collections && collections.length > 0 && (
        <ul className="flex flex-col">
          <FeaturedProducts collections={collections} region={region} />
        </ul>
      )}
    </div>
  )
}
