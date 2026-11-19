"use server"

import { listBrands, BrandDTO } from "@lib/data/brand"

export async function fetchBrandsPage(params: {
  limit?: number
  offset?: number
  q?: string
}): Promise<{ items: BrandDTO[]; count: number }> {
  const { brands, count } = await listBrands(params)
  return { items: brands, count }
}
