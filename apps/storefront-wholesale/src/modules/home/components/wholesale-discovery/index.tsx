import { BrandDTO } from "@lib/data/brand"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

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
        {brands.map((brand) => {
          const coverImage =
            brand.banner || brand.products?.[0]?.thumbnail || null

          return (
            <LocalizedClientLink
              key={brand.id}
              href={`/brands/${brand.handle}`}
              className="group flex flex-col rounded-xl bg-white border border-stone-200/90 hover:border-charcoal-900/50 hover:shadow-md transition duration-200 overflow-hidden"
            >
              {/* Visual Cover */}
              <div className="relative aspect-[16/10] w-full bg-sand-100 overflow-hidden">
                {coverImage ? (
                  <img
                    src={coverImage}
                    alt={brand.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-sand-100 to-sand-200 flex items-center justify-center">
                    <span className="font-serif text-2xl font-bold text-stone-400 tracking-wider">
                      {brand.name.slice(0, 2).toUpperCase()}
                    </span>
                  </div>
                )}

                {/* Brand Logo Avatar */}
                <div className="absolute bottom-2.5 left-2.5 w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-white border border-stone-200 shadow-sm overflow-hidden flex items-center justify-center font-serif text-sm font-bold text-charcoal-900">
                  {brand.logo ? (
                    <img
                      src={brand.logo}
                      alt={brand.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    brand.name.slice(0, 2).toUpperCase()
                  )}
                </div>
              </div>

              {/* Brand Name & Optional Description */}
              <div className="p-3 sm:p-4">
                <h3 className="font-serif text-base sm:text-lg font-semibold text-charcoal-900 group-hover:text-terracotta-600 transition truncate">
                  {brand.name}
                </h3>
                {brand.description && (
                  <p className="text-xs text-stone-600 line-clamp-2 mt-1 leading-relaxed">
                    {brand.description}
                  </p>
                )}
              </div>
            </LocalizedClientLink>
          )
        })}
      </div>
    </section>
  )
}
