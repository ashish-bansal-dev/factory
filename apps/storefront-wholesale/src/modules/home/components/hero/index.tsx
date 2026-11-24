import React from "react"
import Image from "next/image"
import { HttpTypes } from "@medusajs/types"
import { BrandDTO } from "@lib/data/brand"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

interface HeroProps {
  products?: HttpTypes.StoreProduct[]
  brands?: BrandDTO[]
}

export default function Hero({ products = [], brands = [] }: HeroProps) {
  const visualProducts = products
    .filter((p) => p.thumbnail || p.images?.[0]?.url)
    .slice(0, 4)

  const fallbackBrands = brands
    .filter((b) => b.banner || b.logo)
    .slice(0, Math.max(0, 4 - visualProducts.length))

  return (
    <section className="relative border-b border-stone-200 bg-sand-50/70 overflow-hidden font-sans">
      <div className="content-container py-8 sm:py-10 lg:py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Editorial Copy */}
          <div className="md:col-span-6 lg:col-span-5 text-center md:text-left">
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal text-charcoal-900 tracking-tight leading-[1.15]">
              Curated wholesale for{" "}
              <span className="italic">modern retail.</span>
            </h1>

            <p className="text-sm sm:text-base text-stone-600 mt-3 mb-6 max-w-md mx-auto md:mx-0">
              Discover independent brands and the latest wholesale arrivals.
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <LocalizedClientLink
                href="/store"
                className="px-6 py-2.5 rounded-full bg-charcoal-900 text-white font-medium text-sm hover:bg-stone-800 transition shadow-sm"
              >
                Explore Catalog
              </LocalizedClientLink>
              <LocalizedClientLink
                href="/brands"
                className="px-6 py-2.5 rounded-full bg-white border border-stone-300 text-charcoal-900 font-medium text-sm hover:bg-sand-100 transition"
              >
                Browse Brands
              </LocalizedClientLink>
            </div>
          </div>

          {/* Visual-First Product Mosaic */}
          {(visualProducts.length > 0 || fallbackBrands.length > 0) && (
            <div className="md:col-span-6 lg:col-span-7">
              <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
                {visualProducts.map((product) => {
                  const imageSrc =
                    product.thumbnail || product.images?.[0]?.url || ""
                  return (
                    <LocalizedClientLink
                      key={product.id}
                      href={`/products/${product.handle}`}
                      className="group relative aspect-[3/4] rounded-xl overflow-hidden bg-sand-100 border border-stone-200/80 shadow-xs"
                    >
                      <Image
                        src={imageSrc}
                        alt={product.title}
                        fill
                        sizes="(max-width: 768px) 25vw, 15vw"
                        className="object-cover object-center group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-charcoal-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end p-2">
                        <span className="text-[11px] font-medium text-white line-clamp-1">
                          {product.title}
                        </span>
                      </div>
                    </LocalizedClientLink>
                  )
                })}

                {fallbackBrands.map((brand) => {
                  const brandImg = brand.banner || brand.logo || ""
                  return (
                    <LocalizedClientLink
                      key={brand.id}
                      href={`/brands/${brand.handle}`}
                      className="group relative aspect-[3/4] rounded-xl overflow-hidden bg-sand-100 border border-stone-200/80 shadow-xs"
                    >
                      <img
                        src={brandImg}
                        alt={brand.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-charcoal-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end p-2">
                        <span className="text-[11px] font-medium text-white line-clamp-1">
                          {brand.name}
                        </span>
                      </div>
                    </LocalizedClientLink>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
