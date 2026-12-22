import { useMemo, useState } from "react"
import { BrandDTO, ProductDTO } from "@mercurjs/types"
import {
  Button,
  Checkbox,
  Container,
  FocusModal,
  Heading,
  toast,
  usePrompt,
} from "@medusajs/ui"
import { PencilSquare, PlusMini, Trash } from "@medusajs/icons"
import { keepPreviousData } from "@tanstack/react-query"
import {
  RowSelectionState,
  createColumnHelper,
} from "@tanstack/react-table"
import { useTranslation } from "react-i18next"
import { ActionMenu } from "@components/common/action-menu"
import { _DataTable } from "@components/table/data-table"
import { useManageBrandProducts } from "@hooks/api/brands"
import { useProducts } from "@hooks/api/products"
import { useProductTableColumns } from "@hooks/table/columns/use-product-table-columns"
import { useProductTableFilters } from "@hooks/table/filters/use-product-table-filters"
import { useProductTableQuery } from "@hooks/table/query/use-product-table-query"
import { useDataTable } from "@hooks/use-data-table"

const PAGE_SIZE = 10
const MODAL_PAGE_SIZE = 50
const MODAL_PREFIX = "bp"
const columnHelper = createColumnHelper<ProductDTO>()

export const BrandProductsSection = ({ brand }: { brand: BrandDTO }) => {
  const { t } = useTranslation()
  const prompt = usePrompt()

  const assignedIds = useMemo(
    () => (brand.products ?? []).map((p) => p.id).filter(Boolean),
    [brand.products]
  )
  const assignedIdSet = useMemo(() => new Set(assignedIds), [assignedIds])

  const { searchParams, raw } = useProductTableQuery({ pageSize: PAGE_SIZE })

  const {
    products: fetchedProducts = [],
    count: fetchedCount = 0,
    isLoading,
    isError,
    error,
  } = useProducts(
    {
      limit: PAGE_SIZE,
      ...searchParams,
      id: assignedIds,
    },
    {
      enabled: assignedIds.length > 0,
      placeholderData: keepPreviousData,
    }
  )

  const products = (
    assignedIds.length > 0 ? fetchedProducts : []
  ) as unknown as ProductDTO[]
  const count = assignedIds.length > 0 ? fetchedCount : 0

  const filters = useProductTableFilters()
  const { mutateAsync: manageProducts } = useManageBrandProducts(brand.id)

  const columns = useAssignedColumns(brand.id)

  const { table } = useDataTable({
    data: products,
    columns,
    getRowId: (row) => row.id,
    count,
    enablePagination: true,
    enableRowSelection: true,
    pageSize: PAGE_SIZE,
  })

  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleBulkRemove = async (selection: Record<string, boolean>) => {
    const ids = Object.keys(selection)
    if (!ids.length) {
      return
    }

    const confirmed = await prompt({
      title: t("general.areYouSure"),
      description: `Remove ${ids.length} ${
        ids.length === 1 ? "product" : "products"
      } from ${brand.name}?`,
      confirmText: t("actions.remove"),
      cancelText: t("actions.cancel"),
    })

    if (!confirmed) {
      return
    }

    try {
      await manageProducts({ remove: ids })
      toast.success(
        `Removed ${ids.length} ${
          ids.length === 1 ? "product" : "products"
        } from ${brand.name}`
      )
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to remove products"
      toast.error(message)
    }
  }

  if (isError) {
    throw error
  }

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">{t("products.domain")}</Heading>
        <Button
          size="small"
          variant="secondary"
          onClick={() => setIsModalOpen(true)}
        >
          <PlusMini />
          Assign Products
        </Button>
      </div>

      <_DataTable
        table={table}
        columns={columns}
        search
        pagination
        pageSize={PAGE_SIZE}
        navigateTo={({ original }) => `/products/${original.id}`}
        count={count}
        filters={filters}
        isLoading={assignedIds.length > 0 && isLoading}
        orderBy={[
          { key: "title", label: t("fields.title") },
          { key: "created_at", label: t("fields.createdAt") },
          { key: "updated_at", label: t("fields.updatedAt") },
        ]}
        defaultOrder={searchParams.order}
        queryObject={raw}
        commands={[
          {
            action: handleBulkRemove,
            label: t("actions.remove"),
            shortcut: "r",
          },
        ]}
        noRecords={{
          title: "No products assigned",
          message: "Use Assign Products to bulk assign products to this brand.",
        }}
      />

      {isModalOpen && (
        <AssignProductsModal
          brand={brand}
          assignedIdSet={assignedIdSet}
          open={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </Container>
  )
}

const AssignProductsModal = ({
  brand,
  assignedIdSet,
  open,
  onClose,
}: {
  brand: BrandDTO
  assignedIdSet: Set<string>
  open: boolean
  onClose: () => void
}) => {
  const { t } = useTranslation()
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const { mutateAsync: manageProducts, isPending: isMutating } =
    useManageBrandProducts(brand.id)

  const { searchParams, raw } = useProductTableQuery({
    prefix: MODAL_PREFIX,
    pageSize: MODAL_PAGE_SIZE,
  })

  const { products = [], count = 0, isLoading, isError, error } = useProducts(
    {
      ...searchParams,
    },
    {
      placeholderData: keepPreviousData,
    }
  )

  const columns = useAssignColumns()
  const filters = useProductTableFilters()

  const unassignedProducts = useMemo(
    () =>
      (products as unknown as ProductDTO[]).filter(
        (p) => !assignedIdSet.has(p.id)
      ),
    [products, assignedIdSet]
  )

  const unassignedCount = useMemo(() => {
    const filteredOnPage = products.length - unassignedProducts.length
    const hasFilters = Boolean(
      searchParams.q ||
        searchParams.status ||
        searchParams.collection_id ||
        searchParams.category_id ||
        searchParams.type_id ||
        searchParams.tag_id
    )
    if (!hasFilters) {
      return Math.max(0, count - assignedIdSet.size)
    }
    return Math.max(0, count - filteredOnPage)
  }, [count, products.length, unassignedProducts.length, assignedIdSet.size, searchParams])

  const { table } = useDataTable({
    data: unassignedProducts,
    columns,
    count: unassignedCount,
    pageSize: MODAL_PAGE_SIZE,
    prefix: MODAL_PREFIX,
    getRowId: (row) => row.id,
    enableRowSelection: true,
    rowSelection: {
      state: rowSelection,
      updater: setRowSelection,
    },
    enablePagination: true,
  })

  const selectedIds = useMemo(
    () =>
      Object.keys(rowSelection).filter(
        (id) => rowSelection[id] && !assignedIdSet.has(id)
      ),
    [rowSelection, assignedIdSet]
  )

  const handleSave = async () => {
    if (!selectedIds.length) {
      return
    }

    try {
      await manageProducts({ add: selectedIds })
      toast.success(
        `Assigned ${selectedIds.length} ${
          selectedIds.length === 1 ? "product" : "products"
        } to ${brand.name}`
      )
      onClose()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to assign products"
      toast.error(message)
    }
  }

  if (isError) {
    throw error
  }

  return (
    <FocusModal
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onClose()
        }
      }}
    >
      <FocusModal.Content className="flex flex-col overflow-hidden">
        <FocusModal.Header>
          <div className="flex items-center gap-x-2">
            <FocusModal.Title>Assign Products to {brand.name}</FocusModal.Title>
          </div>
        </FocusModal.Header>
        <FocusModal.Body className="size-full overflow-hidden">
          <_DataTable
            table={table}
            columns={columns}
            pageSize={MODAL_PAGE_SIZE}
            count={unassignedCount}
            queryObject={raw}
            filters={filters}
            orderBy={[
              { key: "title", label: t("fields.title") },
              { key: "created_at", label: t("fields.createdAt") },
              { key: "updated_at", label: t("fields.updatedAt") },
            ]}
            prefix={MODAL_PREFIX}
            isLoading={isLoading}
            layout="fill"
            pagination
            search="autofocus"
          />
        </FocusModal.Body>
        <FocusModal.Footer>
          <div className="flex items-center justify-end gap-x-2">
            <Button size="small" variant="secondary" onClick={onClose}>
              {t("actions.cancel")}
            </Button>
            <Button
              size="small"
              isLoading={isMutating}
              disabled={selectedIds.length === 0}
              onClick={handleSave}
            >
              {selectedIds.length > 0
                ? `Assign ${selectedIds.length} ${
                    selectedIds.length === 1 ? "Product" : "Products"
                  }`
                : t("actions.save")}
            </Button>
          </div>
        </FocusModal.Footer>
      </FocusModal.Content>
    </FocusModal>
  )
}

const ProductActions = ({
  product,
  brandId,
}: {
  product: ProductDTO
  brandId: string
}) => {
  const { t } = useTranslation()
  const prompt = usePrompt()
  const { mutateAsync } = useManageBrandProducts(brandId)

  const handleRemove = async () => {
    const confirmed = await prompt({
      title: t("general.areYouSure"),
      description: `Remove "${product.title}" from this brand?`,
      confirmText: t("actions.remove"),
      cancelText: t("actions.cancel"),
    })

    if (!confirmed) {
      return
    }

    try {
      await mutateAsync({ remove: [product.id] })
      toast.success(`Removed "${product.title}" from brand`)
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to remove product"
      toast.error(message)
    }
  }

  return (
    <ActionMenu
      groups={[
        {
          actions: [
            {
              icon: <PencilSquare />,
              label: t("actions.edit"),
              to: `/products/${product.id}/edit`,
            },
          ],
        },
        {
          actions: [
            {
              icon: <Trash />,
              label: t("actions.remove"),
              onClick: handleRemove,
            },
          ],
        },
      ]}
    />
  )
}

const useAssignedColumns = (brandId: string) => {
  const baseColumns = useProductTableColumns()

  return useMemo(
    () => [
      columnHelper.display({
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsSomePageRowsSelected()
                ? "indeterminate"
                : table.getIsAllPageRowsSelected()
            }
            onCheckedChange={(value) =>
              table.toggleAllPageRowsSelected(!!value)
            }
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            onClick={(e) => e.stopPropagation()}
          />
        ),
      }),
      ...baseColumns,
      columnHelper.display({
        id: "actions",
        cell: ({ row }) => (
          <ProductActions product={row.original} brandId={brandId} />
        ),
      }),
    ],
    [baseColumns, brandId]
  )
}

const useAssignColumns = () => {
  const baseColumns = useProductTableColumns()

  return useMemo(
    () => [
      columnHelper.display({
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsSomePageRowsSelected()
                ? "indeterminate"
                : table.getIsAllPageRowsSelected()
            }
            onCheckedChange={(value) =>
              table.toggleAllPageRowsSelected(!!value)
            }
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            onClick={(e) => e.stopPropagation()}
          />
        ),
      }),
      ...baseColumns,
    ],
    [baseColumns]
  )
}
