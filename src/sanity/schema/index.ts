import { author } from "./author"
import { blog } from "./blog"
import { category } from "./category"
import { footer } from "./footer"
import { header } from "./header"
import { link } from "./link"
import { metadata } from "./metadata"
import { post } from "./post"

export const singletons = [header, footer, metadata, blog]

export const schemaTypes = [
  post,
  category,
  author,
  link,
  ...singletons,
]
