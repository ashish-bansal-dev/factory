import { Outlet, useLoaderData, useParams } from "react-router-dom"
import { Container, Heading, StatusBadge } from "@medusajs/ui"
import { BrandStatus } from "@mercurjs/types"
import { useBrand } from "@hooks/api/brands"
import { TwoColumnPageSkeleton } from "@components/common/skeleton"
import { TwoColumnPage } from "@components/layout/pages"
import { SectionRow } from "@components/common/section"
import { BrandGeneralSection } from "./components/brand-general-section"
import { BrandProductsSection } from "./components/brand-products-section"
import { BrandSellersSection } from "./components/brand-sellers-section"
import { brandLoader } from "./loader"

const formatDate = (value?: string | Date | null) => {
  if (!value) {
    return "-"
  }
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export const BrandDetail = () => {
  const { id } = useParams()
  const initialData = useLoaderData() as Awaited<ReturnType<typeof brandLoader>>
  const { brand, isLoading } = useBrand(
    id!,
    { fields: "*products,*sellers" },
    {
      initialData,
    }
  )

  if (isLoading || !brand) {
    return (
      <TwoColumnPageSkeleton
        mainSections={2}
        sidebarSections={2}
        showJSON
        showMetadata
      />
    )
  }

  const statusColor =
    brand.status === BrandStatus.APPROVED
      ? "green"
      : brand.status === BrandStatus.PENDING_APPROVAL
      ? "orange"
      : brand.status === BrandStatus.REJECTED
      ? "red"
      : "grey"

  return (
    <>
      <TwoColumnPage data={brand} showJSON showMetadata>
        <TwoColumnPage.Main>
          <BrandGeneralSection brand={brand} />
          <BrandProductsSection brand={brand} />
        </TwoColumnPage.Main>
        <TwoColumnPage.Sidebar>
          <Container className="divide-y p-0">
            <div className="flex items-center justify-between px-6 py-4">
              <Heading level="h2">Summary</Heading>
            </div>
            <SectionRow
              title="Status"
              value={
                <StatusBadge color={statusColor} className="capitalize">
                  {brand.status?.replace(/_/g, " ") ?? "Unknown"}
                </StatusBadge>
              }
            />
            <SectionRow
              title="Products"
              value={String(brand.products?.length ?? 0)}
            />
            <SectionRow
              title="Sellers"
              value={String(brand.sellers?.length ?? 0)}
            />
            <SectionRow title="Created" value={formatDate(brand.created_at)} />
            <SectionRow title="Updated" value={formatDate(brand.updated_at)} />
          </Container>
          <BrandSellersSection brand={brand} />
        </TwoColumnPage.Sidebar>
      </TwoColumnPage>
      <Outlet />
    </>
  )
}
