import { defineField, defineType } from "sanity"

export const blog = defineType({
  name: "blog",
  title: "Blog",
  type: "document",
  fields: [
    defineField({
      name: "heroHeading",
      type: "text",
      rows: 2,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "listHeading",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "featured",
      description:
        "Spotlighted post on the index. Falls back to the newest post when unset.",
      type: "reference",
      to: [{ type: "post" }],
    }),
  ],
  preview: {
    prepare: () => ({ title: "Blog" }),
  },
})
