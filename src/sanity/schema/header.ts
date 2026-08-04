import {
  defineArrayMember,
  defineField,
  defineType,
} from "sanity"

export const header = defineType({
  name: "header",
  title: "Header",
  type: "document",
  fields: [
    defineField({
      name: "links",
      type: "array",
      of: [defineArrayMember({ type: "link" })],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "cta",
      title: "CTA button",
      type: "link",
    }),
  ],
  preview: {
    prepare: () => ({ title: "Header" }),
  },
})
