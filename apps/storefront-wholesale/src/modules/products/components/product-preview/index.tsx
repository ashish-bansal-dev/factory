import React from "react"
import Image from "next/image"
import { getProductPrice } from "@lib/util/get-product-price"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import PlaceholderImage from "@modules/common/icons/placeholder-image"
import AddToQuoteButton from "../add-to-quote-button"

export default function ProductPreview({
  product,
  isFeatured: _isFeatured,
  region: _region,
}: {
  product: HttpTypes.StoreProduct
  isFeatured?: boolean
  region: HttpTypes.StoreRegion
}) {
  const { cheapestPrice } = getProductPrice({
    product,
  })

  const metadata = product.metadata || {}
  const bundleSize =
    typeof metadata.bundle_size === "number"
      ? metadata.bundle_size
      : Number(metadata.bundle_size) || 1

  const mrp =
    typeof metadata.mrp === "number"
      ? metadata.mrp
      : typeof metadata.msrp === "number"
      ? metadata.msrp
      : cheapestPrice?.mrp_number || 0

  const unitPrice = cheapestPrice?.calculated_price_number || 0
  let marginPercent: number | null = null
  if (mrp > unitPrice && unitPrice > 0) {
    marginPercent = Math.round(((mrp - unitPrice) / mrp) * 100)
  }

  const seller = (product as any).seller || (product as any).sellers?.[0]
  const brand = (product as any).brand

  // Variant & option metadata extraction
  const variants = product.variants || []
  const variantCount = variants.length
  const sizeOption = product.options?.find(
    (o) =>
      o.title?.toLowerCase() === "size" || o.title?.toLowerCase() === "sizes"
  )
  const sizeCount = sizeOption?.values?.length || 0
  const colorOption = product.options?.find(
    (o) =>
      o.title?.toLowerCase() === "color" ||
      o.title?.toLowerCase() === "colour" ||
      o.title?.toLowerCase() === "colors"
  )
  const colorCount = colorOption?.values?.length || 0

  const variantBadgeText =
    sizeCount > 1 && colorCount > 1
      ? `${sizeCount} Sizes · ${colorCount} Colors`
      : sizeCount > 1
      ? `${sizeCount} Sizes`
      : colorCount > 1
      ? `${colorCount} Colors`
      : variantCount > 1
      ? `${variantCount} Options`
      : null

  const thumbnail = product.thumbnail || product.images?.[0]?.url

  return (
    <div
      data-testid="product-wrapper"
      className="group relative rounded-xl bg-white border border-stone-200/90 hover:border-charcoal-900/60 hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden font-sans"
    >
      <LocalizedClientLink
        href={`/products/${product.handle}`}
        className="block flex-1 flex flex-col"
      >
        {/* Compact 4:5 Image with Informative Badges */}
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-sand-100">
          {thumbnail ? (
            <Image
              src={thumbnail}
              alt={product.title}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              className="object-cover object-center group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-sand-100 text-stone-400">
              <PlaceholderImage size={24} />
            </div>
          )}

          {/* Top-Left: Pack Size Badge */}
          {bundleSize > 1 && (
            <div className="absolute top-2 left-2 z-10">
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-charcoal-900/90 text-white shadow-xs backdrop-blur-xs">
                Pack of {bundleSize}
              </span>
            </div>
          )}

          {/* Top-Right: Retail Margin Badge */}
          {marginPercent !== null && marginPercent > 0 && (
            <div className="absolute top-2 right-2 z-10">
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-forest-800 text-emerald-100 shadow-xs border border-emerald-500/30 backdrop-blur-xs">
                {marginPercent}% Margin
              </span>
            </div>
          )}

          {/* Bottom-Left: Options / Sizes Overlay */}
          {variantBadgeText && (
            <div className="absolute bottom-2 left-2 z-10">
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-semibold bg-white/95 text-charcoal-900 shadow-xs backdrop-blur-xs border border-stone-200/70">
                {variantBadgeText}
              </span>
            </div>
          )}
        </div>

        {/* Content Section: High Information Density */}
        <div className="p-2.5 sm:p-3 flex flex-col justify-between flex-1 gap-1.5">
          <div>
            {/* Maker / Brand Line with Verified Badge */}
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider truncate">
                {brand?.name || seller?.name || "Direct Factory"}
              </span>
              {seller?.is_premium && (
                <span className="text-[9px] font-bold text-forest-700 bg-forest-50 px-1 py-0.2 rounded border border-forest-700/20 shrink-0">
                  Verified
                </span>
              )}
            </div>

            {/* Product Title */}
            <h3
              className="text-xs sm:text-[13px] font-semibold text-charcoal-900 group-hover:text-terracotta-600 transition leading-snug line-clamp-2 min-h-[2rem]"
              data-testid="product-title"
            >
              {product.title}
            </h3>
          </div>

          {/* Wholesale Pricing & Pack Commercials */}
          <div className="pt-1.5 border-t border-stone-100">
            <div className="flex items-baseline justify-between gap-1 flex-wrap">
              <div className="flex items-baseline gap-1">
                <span className="text-sm sm:text-base font-bold text-charcoal-900 tracking-tight">
                  {cheapestPrice?.calculated_price || "Inquire"}
                </span>
                <span className="text-[10px] text-stone-500">/ pc</span>
              </div>
              {mrp > 0 && (
                <span className="text-[10px] text-stone-400 line-through">
                  MRP {convertToLocale({ amount: mrp, currency_code: cheapestPrice?.currency_code || "inr" })}
                </span>
              )}
            </div>

            {bundleSize > 1 && cheapestPrice?.calculated_price_number && (
              <div className="text-[10px] text-stone-600 font-medium mt-0.5">
                {convertToLocale({
                  amount: cheapestPrice.calculated_price_number * bundleSize,
                  currency_code: cheapestPrice.currency_code || "inr",
                })}{" "}
                / pack ({bundleSize} pcs)
              </div>
            )}
          </div>
        </div>
      </LocalizedClientLink>

      {/* Action Row: Compact Quote Button */}
      <div className="px-2.5 pb-2.5 sm:px-3 sm:pb-3 pt-0">
        <AddToQuoteButton product={product} />
      </div>
    </div>
  )
}
