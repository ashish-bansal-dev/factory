import { BrandDTO } from "@mercurjs/types"
import { Container, Heading, StatusBadge, Text } from "@medusajs/ui"
import { BuildingStorefront } from "@medusajs/icons"
import { Link } from "react-router-dom"
import { Thumbnail } from "@components/common/thumbnail"

type SellerSummary = {
  id: string
  name: string
  email?: string | null
  logo?: string | null
  status?: string | null
}

export const BrandSellersSection = ({ brand }: { brand: BrandDTO }) => {
  const sellers = (brand.sellers ?? []) as SellerSummary[]

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">Authorized Sellers</Heading>
        <Text size="xsmall" className="text-ui-fg-subtle">
          {sellers.length}
        </Text>
      </div>

      {sellers.length === 0 ? (
        <div className="px-6 py-6 text-center">
          <Text size="small" className="text-ui-fg-subtle">
            No sellers assigned to this brand.
          </Text>
        </div>
      ) : (
        <div className="divide-y">
          {sellers.map((seller) => (
            <Link
              key={seller.id}
              to={`/stores/${seller.id}`}
              className="flex items-center justify-between gap-x-3 px-6 py-3 transition-colors hover:bg-ui-bg-subtle-hover"
            >
              <div className="flex items-center gap-x-3 min-w-0">
                {seller.logo ? (
                  <Thumbnail src={seller.logo} size="small" />
                ) : (
                  <div className="flex size-6 items-center justify-center rounded-md border border-ui-border-base bg-ui-bg-subtle text-ui-fg-muted shrink-0">
                    <BuildingStorefront className="size-3.5" />
                  </div>
                )}
                <div className="flex flex-col min-w-0">
                  <Text size="small" weight="plus" className="truncate">
                    {seller.name}
                  </Text>
                  {seller.email && (
                    <Text size="xsmall" className="text-ui-fg-subtle truncate">
                      {seller.email}
                    </Text>
                  )}
                </div>
              </div>
              {seller.status && (
                <StatusBadge
                  color={seller.status === "open" ? "green" : "grey"}
                  className="capitalize shrink-0"
                >
                  {seller.status}
                </StatusBadge>
              )}
            </Link>
          ))}
        </div>
      )}
    </Container>
  )
}
