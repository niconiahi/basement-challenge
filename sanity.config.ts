import { visionTool } from "@sanity/vision"
import { defineConfig } from "sanity"
import { structureTool } from "sanity/structure"
import { schemaTypes, singletons } from "@/sanity/schema"

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET
if (!projectId || !dataset) {
  throw new Error(
    "Missing NEXT_PUBLIC_SANITY_PROJECT_ID or NEXT_PUBLIC_SANITY_DATASET",
  )
}

const singletonNames: string[] = singletons.map(
  ({ name }) => name,
)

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
          !singletonNames.includes(schemaType),
      ),
  },
  document: {
    // Keep singletons single: no duplicate/delete/unpublish on the pinned docs
    actions: (actions, { schemaType }) =>
      singletonNames.includes(schemaType)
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
            ...singletons.map(({ name, title }) =>
              S.listItem()
                .id(name)
                .title(title ?? name)
                .child(
                  S.document()
                    .schemaType(name)
                    .documentId(name),
                ),
            ),
            S.divider(),
            ...S.documentTypeListItems().filter(
              (item) =>
                !singletonNames.includes(
                  item.getId() ?? "",
                ),
            ),
          ]),
    }),
    visionTool(),
  ],
})
