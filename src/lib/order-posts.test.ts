import { expect, test } from "vitest"
import { orderByCover } from "./order-posts"

type P = { id: string; cover?: unknown }
const cover = (id: string): P => ({ id, cover: {} })
const plain = (id: string): P => ({ id })
const ids = (posts: { id: string }[]) =>
  posts.map((p) => p.id)

test("emits alternating full triples, then merges leftovers cover-first", () => {
  const posts = [
    ...["C0", "C1", "C2", "C3", "C4", "C5", "C6", "C7"].map(
      cover,
    ),
    ...["P0", "P1", "P2", "P3"].map(plain),
  ]
  // rows: C0-2 | P0-2 | C3-5 | (leftover) C6 C7 P3
  expect(ids(orderByCover(posts))).toEqual([
    "C0",
    "C1",
    "C2",
    "P0",
    "P1",
    "P2",
    "C3",
    "C4",
    "C5",
    "C6",
    "C7",
    "P3",
  ])
})

test("keeps every post exactly once", () => {
  const posts = [...Array(7)]
    .map((_, i) => cover(`C${i}`))
    .concat([...Array(5)].map((_, i) => plain(`P${i}`)))
  expect(ids(orderByCover(posts)).sort()).toEqual(
    ids(posts).sort(),
  )
})

test("all-cover stays in order", () => {
  const posts = ["C0", "C1", "C2", "C3"].map(cover)
  expect(ids(orderByCover(posts))).toEqual([
    "C0",
    "C1",
    "C2",
    "C3",
  ])
})
