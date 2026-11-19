import { Metadata } from "next"
import { notFound } from "next/navigation"
import { getBrandByHandle } from "@lib/data/brand"
import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { listCategories } from "@lib/data/categories"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { sortProducts } from "@lib/util/sort-products"
import BrandStorefrontClient from "@modules/brands/templates/brand-storefront-client"

export async function generateMetadata(props: {
  params: Promise<{ handle: string }>
}): Promise<Metadata> {
  const { handle } = await props.params
  const brand = await getBrandByHandle(handle)

  if (!brand) {
    return { title: "Brand Not Found | FactoryTribe" }
  }

  return {
    title: `${brand.name} - Wholesale Brand Catalog | FactoryTribe`,
    description: brand.description || `Browse wholesale products from ${brand.name}.`,
  }
}

export default async function BrandProfilePage(props: {
  params: Promise<{ countryCode: string; handle: string }>
  searchParams: Promise<{ sortBy?: SortOptions; category?: string }>
}) {
  const { countryCode, handle } = await props.params
  const { sortBy, category } = await props.searchParams

  const brand = await getBrandByHandle(handle)
  if (!brand) {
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
        brand_id: brand.id,
        ...(category ? { category_id: [category] } : {}),
        limit: 24,
      },
    }),
  ])

  const initialProducts = sortProducts(response.products, sort)

  return (
    <div className="content-container py-8 font-sans">
      <BrandStorefrontClient
        brand={brand}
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
