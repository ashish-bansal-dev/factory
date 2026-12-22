import { BrandDTO, BrandStatus } from "@mercurjs/types"
import { createColumnHelper } from "@tanstack/react-table"
import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import { ArrowUpRightOnBox } from "@medusajs/icons"
import { Thumbnail } from "../../../components/common/thumbnail"
import { TextCell } from "../../../components/table/table-cells/common/text-cell"
import { DateCell } from "../../../components/table/table-cells/common/date-cell"
import { StatusCell } from "../../../components/table/table-cells/common/status-cell"
import { PlaceholderCell } from "../../../components/table/table-cells/common/placeholder-cell"

const columnHelper = createColumnHelper<BrandDTO>()

const getBrandStatus = (
  status?: BrandStatus | string
): { color: "green" | "orange" | "red" | "grey"; label: string } => {
  if (status === BrandStatus.APPROVED) {
    return { color: "green", label: "Approved" }
  }
  if (status === BrandStatus.PENDING_APPROVAL) {
    return { color: "orange", label: "Pending approval" }
  }
  if (status === BrandStatus.REJECTED) {
    return { color: "red", label: "Rejected" }
  }
  return {
    color: "grey",
    label: status ? status.replace(/_/g, " ") : "Unknown",
  }
}

export const useBrandTableColumns = () => {
  const { t } = useTranslation()

  return useMemo(
    () => [
      columnHelper.accessor("name", {
        header: t("fields.name"),
        cell: ({ getValue, row }) => (
          <div className="flex h-full w-full max-w-[250px] items-center gap-x-3 overflow-hidden">
            <div className="w-fit flex-shrink-0">
              <Thumbnail src={row.original.logo ?? null} size="small" />
            </div>
            <span className="truncate">{getValue()}</span>
          </div>
        ),
      }),
      columnHelper.accessor("handle", {
        header: t("fields.handle"),
        cell: ({ getValue }) => {
          const handle = getValue()
          if (!handle) {
            return <PlaceholderCell />
          }
          return <TextCell text={`/${handle}`} />
        },
      }),
      columnHelper.accessor("status", {
        header: t("fields.status"),
        cell: ({ getValue }) => {
          const { color, label } = getBrandStatus(getValue())
          return <StatusCell color={color}>{label}</StatusCell>
        },
      }),
      columnHelper.accessor("products", {
        header: t("products.domain"),
        cell: ({ getValue }) => <TextCell text={String(getValue()?.length ?? 0)} />,
      }),
      columnHelper.accessor("sellers", {
        header: "Sellers",
        cell: ({ getValue }) => <TextCell text={String(getValue()?.length ?? 0)} />,
      }),
      columnHelper.accessor("website_url", {
        header: t("fields.website"),
        cell: ({ getValue }) => {
          const url = getValue()
          if (!url) {
            return <PlaceholderCell />
          }

          return (
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="txt-compact-small inline-flex items-center gap-x-1 text-ui-fg-interactive hover:underline"
            >
              <span className="max-w-[140px] truncate">
                {url.replace(/^https?:\/\//, "")}
              </span>
              <ArrowUpRightOnBox className="size-3 shrink-0" />
            </a>
          )
        },
      }),
      columnHelper.accessor("created_at", {
        header: t("fields.createdAt"),
        cell: ({ getValue }) => <DateCell date={getValue()} />,
      }),
    ],
    [t]
  )
}
