import { visionTool } from "@sanity/vision"
import { defineConfig } from "sanity"
import { structureTool } from "sanity/structure"
import { schemaTypes } from "@/sanity/schema"

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET
if (!projectId || !dataset) {
  throw new Error(
    "Missing NEXT_PUBLIC_SANITY_PROJECT_ID or NEXT_PUBLIC_SANITY_DATASET",
  )
}

const singletons = ["header", "footer", "metadata", "blog"]

export default defineConfig({
  basePath: "/studio",
  projectId,
  dataset,
  schema: {
    types: schemaTypes,
    // Singletons are created by the pinned structure entries, never from "new document"
    templates: (templates) =>
      templates.filter(
        ({ schemaType }) =>
          !singletons.includes(schemaType),
      ),
  },
  document: {
    // Keep singletons single: no duplicate/delete/unpublish on the pinned docs
    actions: (actions, { schemaType }) =>
      singletons.includes(schemaType)
        ? actions.filter(
            ({ action }) =>
              ![
                "duplicate",
                "delete",
                "unpublish",
              ].includes(action ?? ""),
          )
        : actions,
  },
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Content")
          .items([
            ...singletons.map((type) =>
              S.listItem()
                .id(type)
                .title(
                  type.charAt(0).toUpperCase() +
                    type.slice(1),
                )
                .child(
                  S.document()
                    .schemaType(type)
                    .documentId(type),
                ),
            ),
            S.divider(),
            ...S.documentTypeListItems().filter(
              (item) =>
                !singletons.includes(item.getId() ?? ""),
            ),
          ]),
    }),
    visionTool(),
  ],
})
