import { Link } from "@medusajs/framework/modules-sdk"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import {
  StepResponse,
  WorkflowResponse,
  createStep,
  createWorkflow,
} from "@medusajs/framework/workflows-sdk"
import { MercurModules } from "@mercurjs/types"

type ManageBrandProductsWorkflowInput = {
  brand_id: string
  add?: string[]
  remove?: string[]
}

type BrandProductLinkPair = {
  product_id: string
  brand_id: string
}

type ManageBrandProductsCompensation = {
  created: BrandProductLinkPair[]
  dismissed: BrandProductLinkPair[]
}

type ProductWithBrand = {
  id: string
  brand?: { id?: string | null } | null
}

export const manageBrandProductsStep = createStep(
  "manage-brand-products",
  async (input: ManageBrandProductsWorkflowInput, { container }) => {
    const uniqueAddIds = Array.from(new Set((input.add ?? []).filter(Boolean)))
    const uniqueRemoveIds = Array.from(
      new Set((input.remove ?? []).filter(Boolean))
    ).filter((id) => !uniqueAddIds.includes(id))

    const allIds = Array.from(new Set([...uniqueAddIds, ...uniqueRemoveIds]))
    if (!allIds.length) {
      return new StepResponse(input.brand_id, { created: [], dismissed: [] })
    }

    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const remoteLink: Link = container.resolve(ContainerRegistrationKeys.LINK)

    const { data } = await query.graph({
      entity: "product",
      fields: ["id", "brand.id"],
      filters: { id: allIds },
    })

    const currentBrandByProduct = new Map<string, string>()
    for (const product of (data ?? []) as ProductWithBrand[]) {
      if (product.brand?.id) {
        currentBrandByProduct.set(product.id, product.brand.id)
      }
    }

    const dismissed: BrandProductLinkPair[] = []
    const created: BrandProductLinkPair[] = []

    for (const productId of uniqueAddIds) {
      const existingBrandId = currentBrandByProduct.get(productId)
      if (existingBrandId === input.brand_id) {
        continue
      }
      if (existingBrandId) {
        dismissed.push({ product_id: productId, brand_id: existingBrandId })
      }
      created.push({ product_id: productId, brand_id: input.brand_id })
    }

    for (const productId of uniqueRemoveIds) {
      const existingBrandId = currentBrandByProduct.get(productId)
      if (existingBrandId === input.brand_id) {
        dismissed.push({ product_id: productId, brand_id: input.brand_id })
      }
    }

    if (dismissed.length) {
      await remoteLink.dismiss(
        dismissed.map((item) => ({
          [MercurModules.BRAND]: { brand_id: item.brand_id },
          [Modules.PRODUCT]: { product_id: item.product_id },
        }))
      )
    }

    if (created.length) {
      await remoteLink.create(
        created.map((item) => ({
          [MercurModules.BRAND]: { brand_id: item.brand_id },
          [Modules.PRODUCT]: { product_id: item.product_id },
        }))
      )
    }

    return new StepResponse<string, ManageBrandProductsCompensation>(
      input.brand_id,
      { created, dismissed }
    )
  },
  async (compensation, { container }) => {
    if (!compensation) {
      return
    }

    const remoteLink: Link = container.resolve(ContainerRegistrationKeys.LINK)

    if (compensation.created.length) {
      await remoteLink.dismiss(
        compensation.created.map((item) => ({
          [MercurModules.BRAND]: { brand_id: item.brand_id },
          [Modules.PRODUCT]: { product_id: item.product_id },
        }))
      )
    }

    if (compensation.dismissed.length) {
      await remoteLink.create(
        compensation.dismissed.map((item) => ({
          [MercurModules.BRAND]: { brand_id: item.brand_id },
          [Modules.PRODUCT]: { product_id: item.product_id },
        }))
      )
    }
  }
)

export const manageBrandProductsWorkflow = createWorkflow(
  "manage-brand-products",
  (input: ManageBrandProductsWorkflowInput) => {
    const brandId = manageBrandProductsStep(input)
    return new WorkflowResponse(brandId)
  }
)
