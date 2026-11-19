import { Metadata } from "next"
import { listBrands } from "@lib/data/brand"
import BrandsPageClient from "@modules/brands/templates/brands-page-client"

export const metadata: Metadata = {
  title: "Wholesale Brands Directory | FactoryTribe",
  description: "Explore top wholesale apparel brands, indie labels, and authorized suppliers.",
}

export default async function BrandsPage(props: {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await props.searchParams

  const { brands, count } = await listBrands({
    limit: 24,
    offset: 0,
    q,
  })

  return (
    <div className="content-container py-8 sm:py-12 font-sans">
      {/* Header */}
      <div className="mb-6 pb-4 border-b border-stone-200">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-forest-700 bg-forest-50 px-2.5 py-0.5 rounded-full border border-forest-700/20">
            Brand Discovery
          </span>
          <span className="text-xs text-stone-400">•</span>
          <span className="text-xs text-stone-500 font-medium">Curated Wholesale Labels</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-900 tracking-tight">
          Wholesale Brands Directory
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 mt-1 max-w-2xl leading-relaxed">
          Discover verified independent fashion brands and connect with authorized wholesale distributors.
        </p>
      </div>

      <BrandsPageClient
        initialBrands={brands}
        initialCount={count}
        initialQuery={q}
      />
    </div>
  )
}
