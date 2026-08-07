import { defineField, defineType } from "sanity"

export const blogPage = defineType({
  name: "blog_page",
  title: "Blog_Page",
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
      description: "Spotlighted post on the index.",
      type: "reference",
      to: [{ type: "post" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "featuredCta",
      title: "Featured CTA",
      description: "Button on the featured card.",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "allPosts",
      description: "The unfiltered category tab.",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "readMore",
      description: "Button on each grid card.",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "loadMore",
      description: "Button revealing more grid cards.",
      type: "string",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    prepare: () => ({ title: "Blog_Page" }),
  },
})
