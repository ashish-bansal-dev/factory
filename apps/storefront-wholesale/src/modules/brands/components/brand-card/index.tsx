import { BrandDTO } from "@lib/data/brand"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

interface BrandCardProps {
  brand: BrandDTO
}

export default function BrandCard({ brand }: BrandCardProps) {
  const coverImage = brand.banner || brand.products?.[0]?.thumbnail || null

  return (
    <LocalizedClientLink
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
}
