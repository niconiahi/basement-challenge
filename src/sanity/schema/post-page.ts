import { defineField, defineType } from "sanity"

export const postPage = defineType({
  name: "post_page",
  title: "Post_Page",
  type: "document",
  fields: [
    defineField({
      name: "relatedHeading",
      description: "Heading over the related posts row.",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "readMore",
      description: "Button on each related post card.",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "prev",
      title: "Previous",
      description: "Button linking to the previous post.",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "next",
      description: "Button linking to the next post.",
      type: "string",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    prepare: () => ({ title: "Post_Page" }),
  },
})
