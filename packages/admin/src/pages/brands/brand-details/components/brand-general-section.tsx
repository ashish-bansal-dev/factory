import { BrandDTO, BrandStatus } from "@mercurjs/types"
import {
  Container,
  Heading,
  StatusBadge,
  toast,
  usePrompt,
} from "@medusajs/ui"
import {
  ArrowUpRightOnBox,
  CheckCircle,
  PencilSquare,
  Trash,
  XCircle,
} from "@medusajs/icons"
import { useTranslation } from "react-i18next"
import { useNavigate } from "react-router-dom"
import { ActionMenu } from "@components/common/action-menu"
import { Thumbnail } from "@components/common/thumbnail"
import { SectionRow } from "@components/common/section"
import {
  useApproveBrand,
  useDeleteBrand,
  useRejectBrand,
} from "@hooks/api/brands"

export const BrandGeneralSection = ({ brand }: { brand: BrandDTO }) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const prompt = usePrompt()

  const { mutateAsync: deleteBrand } = useDeleteBrand(brand.id)
  const { mutateAsync: approveBrand } = useApproveBrand(brand.id)
  const { mutateAsync: rejectBrand } = useRejectBrand(brand.id)

  const handleDelete = async () => {
    const res = await prompt({
      title: t("general.areYouSure"),
      description: `Are you sure you want to delete brand "${brand.name}"?`,
      confirmText: t("actions.delete"),
      cancelText: t("actions.cancel"),
    })

    if (!res) return

    try {
      await deleteBrand()
      toast.success("Brand deleted successfully")
      navigate("/brands")
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to delete brand"
      toast.error(message)
    }
  }

  const handleApprove = async () => {
    try {
      await approveBrand()
      toast.success(`Brand "${brand.name}" approved successfully`)
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to approve brand"
      toast.error(message)
    }
  }

  const handleReject = async () => {
    const res = await prompt({
      title: "Reject Brand",
      description: `Are you sure you want to reject brand request "${brand.name}"?`,
      confirmText: "Reject",
      cancelText: t("actions.cancel"),
    })

    if (!res) return

    try {
      await rejectBrand()
      toast.success(`Brand "${brand.name}" rejected`)
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to reject brand"
      toast.error(message)
    }
  }

  const isPending = brand.status === BrandStatus.PENDING_APPROVAL
  const statusColor =
    brand.status === BrandStatus.APPROVED
      ? "green"
      : brand.status === BrandStatus.PENDING_APPROVAL
      ? "orange"
      : brand.status === BrandStatus.REJECTED
      ? "red"
      : "grey"

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between gap-4 px-6 py-4">
        <div className="flex items-center gap-x-3 min-w-0">
          <Thumbnail src={brand.logo ?? null} size="base" />
          <div className="flex items-center gap-x-2 min-w-0">
            <Heading className="truncate">{brand.name}</Heading>
            <StatusBadge color={statusColor} className="capitalize shrink-0">
              {brand.status?.replace(/_/g, " ") ?? "Unknown"}
            </StatusBadge>
          </div>
        </div>

        <ActionMenu
          groups={[
            {
              actions: [
                {
                  icon: <PencilSquare />,
                  label: t("actions.edit"),
                  to: `/brands/${brand.id}/edit`,
                },
                ...(isPending
                  ? [
                      {
                        icon: <CheckCircle className="text-ui-fg-interactive" />,
                        label: "Approve Brand",
                        onClick: handleApprove,
                      },
                      {
                        icon: <XCircle className="text-ui-fg-error" />,
                        label: "Reject Brand",
                        onClick: handleReject,
                      },
                    ]
                  : []),
              ],
            },
            {
              actions: [
                {
                  icon: <Trash />,
                  label: t("actions.delete"),
                  onClick: handleDelete,
                },
              ],
            },
          ]}
        />
      </div>

      <SectionRow
        title={t("fields.handle")}
        value={brand.handle ? `/${brand.handle}` : "-"}
      />

      <SectionRow
        title={t("fields.description")}
        value={brand.description || "-"}
      />

      <SectionRow
        title={t("fields.website")}
        value={
          brand.website_url ? (
            <a
              href={brand.website_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-x-1 text-ui-fg-interactive hover:underline"
            >
              {brand.website_url.replace(/^https?:\/\//, "")}
              <ArrowUpRightOnBox className="size-3.5" />
            </a>
          ) : (
            "-"
          )
        }
      />

      {brand.banner && (
        <SectionRow
          title="Banner"
          value={
            <img
              src={brand.banner}
              alt={`${brand.name} banner`}
              className="h-16 w-28 rounded-md border border-ui-border-base object-cover"
            />
          }
        />
      )}
    </Container>
  )
}
