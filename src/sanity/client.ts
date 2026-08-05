import { createClient } from "next-sanity"

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET
if (!projectId || !dataset) {
  throw new Error(
    "Missing NEXT_PUBLIC_SANITY_PROJECT_ID or NEXT_PUBLIC_SANITY_DATASET",
  )
}

export const client = createClient({
  projectId,
  dataset,
  apiVersion: "2026-08-04",
  // Next's tagged data cache owns caching; the API CDN would serve stale
  // results to the very refetch a webhook revalidation triggers.
  useCdn: false,
  perspective: "published",
})
