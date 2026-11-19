import { notFound } from "next/navigation"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"
import { getRegion } from "@lib/data/regions"
import { listProducts } from "@lib/data/products"
import { getCategoryHierarchyIds } from "@lib/data/categories"
import { sortProducts } from "@lib/util/sort-products"
import CategoryPageClient from "./category-page-client"

export default async function CategoryTemplate({
  category,
  sortBy,
  countryCode,
}: {
  category: HttpTypes.StoreProductCategory
  sortBy?: SortOptions
  page?: string
  countryCode: string
}) {
  const sort = sortBy || "created_at"

  if (!category || !countryCode) {
    notFound()
  }

  const region = await getRegion(countryCode)
  if (!region) {
    notFound()
  }

  const parents = [] as HttpTypes.StoreProductCategory[]
  const getParents = (cat: HttpTypes.StoreProductCategory) => {
    if (cat.parent_category) {
      parents.push(cat.parent_category)
      getParents(cat.parent_category)
    }
  }
  getParents(category)

  const categoryHierarchyIds = await getCategoryHierarchyIds(category)

  const { response } = await listProducts({
    countryCode,
    pageParam: 1,
    queryParams: {
      category_id: categoryHierarchyIds,
      limit: 24,
    },
  })

  const sortedInitialProducts = sortProducts(response.products, sort)

  return (
    <div
      className="flex flex-col py-8 content-container font-sans"
      data-testid="category-container"
    >
      <div className="w-full">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-xs text-stone-500 mb-3 flex-wrap">
          <LocalizedClientLink href="/store" className="hover:text-charcoal-900 transition">
            Catalog
          </LocalizedClientLink>
          {parents &&
            [...parents].reverse().map((parent) => (
              <span key={parent.id} className="flex items-center gap-2">
                <span>/</span>
                <LocalizedClientLink
                  className="hover:text-charcoal-900 transition"
                  href={`/categories/${parent.handle}`}
                >
                  {parent.name}
                </LocalizedClientLink>
              </span>
            ))}
          <span>/</span>
          <span className="font-semibold text-charcoal-900">{category.name}</span>
        </div>

        {/* Category Header */}
        <div className="mb-6 pb-4 border-b border-stone-200">
          <h1
            className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-900 tracking-tight"
            data-testid="category-page-title"
          >
            {category.name}
          </h1>
          {category.description ? (
            <p className="text-xs sm:text-sm text-stone-500 mt-1 max-w-2xl leading-relaxed">
              {category.description}
            </p>
          ) : (
            <p className="text-xs sm:text-sm text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Wholesale apparel and merchandise in {category.name} available for bulk pack orders.
            </p>
          )}
        </div>

        {/* Subcategories Rail */}
        {category.category_children && category.category_children.length > 0 && (
          <div className="mb-6 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <span className="text-xs font-semibold text-stone-400 whitespace-nowrap">
              Subcategories:
            </span>
            {category.category_children.map((c) => (
              <LocalizedClientLink
                key={c.id}
                href={`/categories/${c.handle}`}
                className="px-3 py-1 rounded-full text-xs font-medium bg-sand-100 text-charcoal-900 hover:bg-sand-200 whitespace-nowrap transition"
              >
                {c.name}
              </LocalizedClientLink>
            ))}
          </div>
        )}

        {/* Category Client View with Infinite Scroll */}
        <CategoryPageClient
          category={category}
          categoryIds={categoryHierarchyIds}
          initialProducts={sortedInitialProducts}
          initialCount={response.count}
          region={region}
          countryCode={countryCode}
          sortBy={sort}
        />
      </div>
    </div>
  )
}
