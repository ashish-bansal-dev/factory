"use server"

import { listSellers, SellerDTO } from "@lib/data/seller"

export async function fetchSellersPage(params: {
  limit?: number
  offset?: number
  q?: string
}): Promise<{ items: SellerDTO[]; count: number }> {
  const { sellers, count } = await listSellers(params)
  return { items: sellers, count }
}
