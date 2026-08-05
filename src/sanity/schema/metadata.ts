import { defineField, defineType } from "sanity"

export const metadata = defineType({
  name: "metadata",
  title: "Metadata",
  type: "document",
  fields: [
    defineField({
      name: "title",
      description: "Site title (SEO).",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "ogImage",
      title: "OG image",
      type: "image",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    prepare: () => ({ title: "Metadata" }),
  },
})
