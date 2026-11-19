import { sdk } from "@lib/config"
import { HttpTypes } from "@medusajs/types"
import { getCacheOptions } from "./cookies"

export const listCategories = async (query?: Record<string, any>) => {
  const next = {
    ...(await getCacheOptions("categories")),
  }

  const limit = query?.limit || 200

  return sdk.client
    .fetch<{ product_categories: HttpTypes.StoreProductCategory[] }>(
      "/store/product-categories",
      {
        query: {
          fields:
            "*category_children, *products, *parent_category, *parent_category.parent_category",
          limit,
          ...query,
        },
        next,
        cache: "force-cache",
      }
    )
    .then(({ product_categories }) => product_categories)
}

export const getCategoryByHandle = async (categoryHandle: string[]) => {
  const leafHandle = categoryHandle[categoryHandle.length - 1]
  const joinedHandle = categoryHandle.join("/")

  const next = {
    ...(await getCacheOptions("categories")),
  }

  // Medusa category handles are slugs (e.g. "boys-clothing" not "kids/boys-clothing")
  let category = await sdk.client
    .fetch<HttpTypes.StoreProductCategoryListResponse>(
      `/store/product-categories`,
      {
        query: {
          fields:
            "*category_children, *products, *parent_category, *parent_category.parent_category",
          handle: leafHandle,
        },
        next,
        cache: "force-cache",
      }
    )
    .then(({ product_categories }) => product_categories[0])

  if (!category && joinedHandle !== leafHandle) {
    category = await sdk.client
      .fetch<HttpTypes.StoreProductCategoryListResponse>(
        `/store/product-categories`,
        {
          query: {
            fields:
              "*category_children, *products, *parent_category, *parent_category.parent_category",
            handle: joinedHandle,
          },
          next,
          cache: "force-cache",
        }
      )
      .then(({ product_categories }) => product_categories[0])
  }

  return category
}

export const getCategoryHierarchyIds = async (
  category: HttpTypes.StoreProductCategory
): Promise<string[]> => {
  try {
    const allCategories = await listCategories({ limit: 200 })
    const ids: string[] = [category.id]

    const collect = (parentId: string) => {
      for (const cat of allCategories) {
        if (cat.parent_category_id === parentId && !ids.includes(cat.id)) {
          ids.push(cat.id)
          collect(cat.id)
        }
      }
    }
    collect(category.id)
    return ids
  } catch {
    return [category.id]
  }
}
