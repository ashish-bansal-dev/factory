import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { AdditionalData } from "@medusajs/framework/types"
import { HttpTypes } from "@mercurjs/types"

import brandProduct from "../../../links/brand-product-link"
import { createProductsWorkflow } from "../../../workflows/product/workflows/create-products"
import {
  categorizeProductsVariants,
  categorizeProductVariants,
  enrichProductAttributes,
  listProducts,
  transformProductVariants,
  wrapProductVariantsWithOffers,
} from "../../utils"
import { AdminCreateProductType, AdminGetProductsParamsType } from "./validators"

export const GET = async (
  req: AuthenticatedMedusaRequest<AdminGetProductsParamsType>,
  res: MedusaResponse<HttpTypes.AdminProductListResponse>
) => {
  const withOffers = req.queryConfig.fields.some((field) =>
    field.includes("variants.offers")
  )
  if (withOffers) {
    req.queryConfig.fields = req.queryConfig.fields.filter(
      (field) => !field.includes("variants.offers")
    )
  }

  // `sku` lives on the variant; as a product filter it would hit a column that does not exist.
  const { sku, has_brand, ...filters } = req.filterableFields as Record<string, unknown> & {
    sku?: string
    has_brand?: boolean | string
  }
  if (sku) {
    const and = (filters.$and as object[] | undefined) ?? []
    filters.$and = [...and, { variants: { sku } }]
  }

  if (has_brand !== undefined) {
    const wantBranded = has_brand === true || has_brand === "true"
    const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
    const { data: brandLinks } = await query.graph({
      entity: brandProduct.entryPoint,
      fields: ["product_id"],
    })
    const brandedProductIds = Array.from(
      new Set(
        (brandLinks as { product_id?: string | null }[])
          .map((link) => link.product_id)
          .filter((id): id is string => Boolean(id))
      )
    )
    const and = (filters.$and as object[] | undefined) ?? []
    if (wantBranded) {
      filters.$and = [...and, { id: brandedProductIds.length ? brandedProductIds : ["__none__"] }]
    } else if (brandedProductIds.length) {
      filters.$and = [...and, { id: { $nin: brandedProductIds } }]
    }
  }

  const { products, count, estimate_count, offset, limit } = await listProducts<
    HttpTypes.AdminProductListResponse["products"][number]
  >(req.scope, {
    fields: req.queryConfig.fields,
    filters,
    pagination: req.queryConfig.pagination,
    withDeleted: req.queryConfig.withDeleted,
    cache: { ttl: 60 },
    exactCount: true,
  })

  await enrichProductAttributes(req.scope, products as any[])

  if (withOffers) {
    await wrapProductVariantsWithOffers(
      req.scope,
      products as Parameters<typeof wrapProductVariantsWithOffers>[1]
    )
  }

  categorizeProductsVariants(products as any[])

  res.json({ products, count, estimate_count, offset, limit })
}

export const POST = async (
  req: AuthenticatedMedusaRequest<AdminCreateProductType & AdditionalData>,
  res: MedusaResponse<HttpTypes.AdminProductResponse>
) => {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const { additional_data, ...productData } = req.validatedBody
  transformProductVariants(productData as any)

  const { result } = await createProductsWorkflow(req.scope).run({
    input: {
      products: [{
        ...productData,
      }],
      created_by: req.auth_context.actor_id,
      additional_data,
    } as any,
  })

  const createdId = (result as { id: string }[])[0].id

  const {
    data: [product],
  } = await query.graph({
    entity: "product",
    fields: req.queryConfig.fields,
    filters: { id: createdId },
  })

  await enrichProductAttributes(req.scope, [product])
  categorizeProductVariants(product as any)

  res.status(200).json({ product })
}
