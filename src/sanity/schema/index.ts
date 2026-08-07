import { author } from "./author"
import { blogPage } from "./blog-page"
import { category } from "./category"
import { footer } from "./footer"
import { header } from "./header"
import { link } from "./link"
import { metadata } from "./metadata"
import { post } from "./post"
import { postPage } from "./post-page"

export const singletons = [
  header,
  footer,
  metadata,
  blogPage,
  postPage,
]

export const schemaTypes = [
  post,
  category,
  author,
  link,
  ...singletons,
]
