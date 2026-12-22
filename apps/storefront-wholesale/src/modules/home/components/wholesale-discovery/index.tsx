import { BrandDTO } from "@lib/data/brand"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import BrandCard from "@modules/brands/components/brand-card"

interface WholesaleDiscoveryProps {
  brands: BrandDTO[]
}

export default function WholesaleDiscovery({ brands }: WholesaleDiscoveryProps) {
  if (!brands || brands.length === 0) {
    return null
  }

  return (
    <section className="py-10 sm:py-12 border-b border-stone-200 font-sans">
      <div className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-normal text-charcoal-900 tracking-tight">
            Featured Brands
          </h2>
        </div>

        <LocalizedClientLink
          href="/brands"
          className="text-xs sm:text-sm font-medium text-charcoal-900 hover:text-terracotta-600 transition shrink-0"
        >
          View all brands &rarr;
        </LocalizedClientLink>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {brands.map((brand) => (
          <BrandCard key={brand.id} brand={brand} />
        ))}
      </div>
    </section>
  )
}
