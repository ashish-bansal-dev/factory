import { Button, Heading, Text } from "@medusajs/ui"
import { useTranslation } from "react-i18next"
import { Link } from "react-router-dom"

export const BrandListHeader = () => {
  return (
    <div className="flex items-center justify-between px-6 py-4">
      <BrandListTitle />
      <BrandListActions />
    </div>
  )
}

export const BrandListTitle = () => {
  return (
    <div>
      <Heading>Brands</Heading>
      <Text className="text-ui-fg-subtle" size="small">
        Organize your products into brands and manage attribution.
      </Text>
    </div>
  )
}

export const BrandListActions = () => {
  const { t } = useTranslation()

  return (
    <div className="flex items-center justify-center gap-x-2">
      <Link to="create">
        <Button size="small" variant="secondary">
          {t("actions.create")}
        </Button>
      </Link>
    </div>
  )
}
