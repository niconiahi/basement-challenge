import { defineField, defineType } from "sanity"
import { author } from "./author"
import { blog } from "./blog"
import { category } from "./category"
import { footer } from "./footer"
import { header } from "./header"
import { metadata } from "./metadata"
import { post } from "./post"

// Shared by header links, header cta and footer columns; kept here to honor
// the locked schema file list in NAMING §8
const link = defineType({
  name: "link",
  title: "Link",
  type: "object",
  fields: [
    defineField({
      name: "label",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "href",
      type: "string",
      validation: (rule) => rule.required(),
    }),
  ],
})

export const schemaTypes = [
  post,
  category,
  author,
  header,
  footer,
  metadata,
  blog,
  link,
]
