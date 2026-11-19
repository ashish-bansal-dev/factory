import { Metadata } from "next"

import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import StoreTemplate from "@modules/store/templates"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Wholesale Catalog | FactoryTribe",
  description: "Explore wholesale products directly from verified manufacturers.",
}

type Params = {
  searchParams: Promise<{
    sortBy?: SortOptions
    page?: string
    category?: string
    brand?: string
    margin?: string
    q?: string
  }>
  params: Promise<{
    countryCode: string
  }>
}

export default async function StorePage(props: Params) {
  const params = await props.params
  const searchParams = await props.searchParams
  const { sortBy, category, brand } = searchParams

  return (
    <StoreTemplate
      sortBy={sortBy}
      categoryId={category}
      brandId={brand}
      countryCode={params.countryCode}
    />
  )
}
