import {
  defineArrayMember,
  defineField,
  defineType,
} from "sanity"

export const footer = defineType({
  name: "footer",
  title: "Footer",
  type: "document",
  fields: [
    defineField({
      name: "columns",
      description:
        "The three link columns (Website / Legal / Connect).",
      type: "array",
      of: [
        defineArrayMember({
          name: "column",
          type: "object",
          fields: [
            defineField({
              name: "title",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "links",
              type: "array",
              of: [defineArrayMember({ type: "link" })],
              validation: (rule) => rule.required().min(1),
            }),
          ],
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "copyright",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "sodaLine",
      title: "SoDA line",
      type: "string",
      description: '"Proud Member of SoDA"',
    }),
  ],
  preview: {
    prepare: () => ({ title: "Footer" }),
  },
})
