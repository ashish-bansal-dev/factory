import { redirect } from "next/navigation"

export default async function SellerProfilePage(props: {
  params: Promise<{ countryCode: string; handle: string }>
}) {
  const { countryCode } = await props.params
  redirect(`/${countryCode}/store`)
}
