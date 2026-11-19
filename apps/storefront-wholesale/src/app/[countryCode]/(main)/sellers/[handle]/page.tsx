import { Metadata } from "next"
import { notFound } from "next/navigation"
import { getSellerByHandle } from "@lib/data/seller"
import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { listCategories } from "@lib/data/categories"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { sortProducts } from "@lib/util/sort-products"
import SellerStorefrontClient from "@modules/sellers/templates/seller-storefront-client"

export async function generateMetadata(props: {
  params: Promise<{ handle: string }>
}): Promise<Metadata> {
  const { handle } = await props.params
  const seller = await getSellerByHandle(handle)

  if (!seller) {
    return { title: "Supplier Not Found | FactoryTribe" }
  }

  return {
    title: `${seller.name} - Wholesale Showroom | FactoryTribe`,
    description: seller.description || `Browse wholesale products from verified supplier ${seller.name}.`,
  }
}

export default async function SellerProfilePage(props: {
  params: Promise<{ countryCode: string; handle: string }>
  searchParams: Promise<{ sortBy?: SortOptions; category?: string }>
}) {
  const { countryCode, handle } = await props.params
  const { sortBy, category } = await props.searchParams

  const seller = await getSellerByHandle(handle)
  if (!seller) {
    notFound()
  }

  const region = await getRegion(countryCode)
  if (!region) {
    notFound()
  }

  const sort = sortBy || "created_at"

  const [categories, { response }] = await Promise.all([
    listCategories({ limit: 100 }).catch(() => []),
    listProducts({
      countryCode,
      pageParam: 1,
      queryParams: {
        seller_id: seller.id,
        ...(category ? { category_id: [category] } : {}),
        limit: 24,
      },
    }),
  ])

  const initialProducts = sortProducts(response.products, sort)

  return (
    <div className="content-container py-8 font-sans">
      <SellerStorefrontClient
        seller={seller}
        initialProducts={initialProducts}
        initialCount={response.count}
        categories={categories}
        region={region}
        countryCode={countryCode}
        sortBy={sort}
        categoryId={category}
      />
    </div>
  )
}
