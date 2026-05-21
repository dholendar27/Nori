// app/reference/route.ts
import { ApiReference } from '@scalar/nextjs-api-reference'
const config = {
    url: '/openapi.json',
    slug: "Nori-api",
    title: "Nori Api Documentation",
    isEditable: true,
    hideClientButton: true,
    mcp: {
        name: 'My API',
        url: 'https://mcp.example.com',
        disabled: true,
    }

}
export const GET = ApiReference(config)