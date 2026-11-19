import { Metadata } from "next"
import { listSellers } from "@lib/data/seller"
import SellersPageClient from "@modules/sellers/templates/sellers-page-client"

export const metadata: Metadata = {
  title: "Wholesale Suppliers & Manufacturers | FactoryTribe",
  description: "Browse verified wholesale suppliers, apparel manufacturers, and direct factory showrooms.",
}

export default async function SellersPage(props: {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await props.searchParams

  const { sellers, count } = await listSellers({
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
            Factory Direct
          </span>
          <span className="text-xs text-stone-400">•</span>
          <span className="text-xs text-stone-500 font-medium">GST Verified Indian Manufacturers</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-900 tracking-tight">
          Wholesale Suppliers &amp; Manufacturers
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 mt-1 max-w-2xl leading-relaxed">
          Direct access to verified wholesale apparel manufacturers, export houses, and authorized distributors.
        </p>
      </div>

      <SellersPageClient
        initialSellers={sellers}
        initialCount={count}
        initialQuery={q}
      />
    </div>
  )
}
