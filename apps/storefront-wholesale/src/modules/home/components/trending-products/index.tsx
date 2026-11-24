import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductPreview from "@modules/products/components/product-preview"

interface LatestProductsProps {
  products: HttpTypes.StoreProduct[]
  region: HttpTypes.StoreRegion
}

export default function LatestProducts({
  products,
  region,
}: LatestProductsProps) {
  if (!products || products.length === 0) {
    return null
  }

  return (
    <section className="py-10 sm:py-12 border-b border-stone-200 font-sans">
      <div className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-normal text-charcoal-900 tracking-tight">
            Latest Products
          </h2>
        </div>

        <LocalizedClientLink
          href="/store"
          className="text-xs sm:text-sm font-medium text-charcoal-900 hover:text-terracotta-600 transition shrink-0"
        >
          View all &rarr;
        </LocalizedClientLink>
      </div>

      <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {products.map((product) => (
          <li key={product.id}>
            <ProductPreview product={product} region={region} />
          </li>
        ))}
      </ul>
    </section>
  )
}
