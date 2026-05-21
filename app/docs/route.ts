// app/reference/route.ts
import { ApiReference } from '@scalar/nextjs-api-reference'
const config = {
    url: '/openapi.json',
    slug: "Nori-api",
    title: "Nori Api Documentation",
    isEditable: true,
    hideClientButton: true,

}
export const GET = ApiReference(config)