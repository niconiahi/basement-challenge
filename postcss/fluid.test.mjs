import { expect, test } from "vitest"
import { expand } from "./fluid.mjs"

// Each case is a real footer token: fluid(min,max) must reproduce the exact
// clamp() that was hand-computed at 390→1920, so the migration is a provable no-op.
test("expand reproduces the existing hand-computed clamps", () => {
  expect(expand("0.5rem", "1rem")).toBe(
    "clamp(0.5rem, 0.3725rem + 0.5229vw, 1rem)",
  )
  expect(expand("20.875rem", "34.375rem")).toBe(
    "clamp(20.875rem, 17.4338rem + 14.1176vw, 34.375rem)",
  )
  expect(expand("0.5625rem", "0.875rem")).toBe(
    "clamp(0.5625rem, 0.4828rem + 0.3268vw, 0.875rem)",
  )
  expect(expand("0.75rem", "1.5rem")).toBe(
    "clamp(0.75rem, 0.5588rem + 0.7843vw, 1.5rem)",
  )
})

test("equal endpoints collapse to a bare value, no clamp", () => {
  expect(expand("1rem", "1rem")).toBe("1rem")
})

test("--spacing(n) args resolve statically and equal their rem equivalents", () => {
  // --spacing(5)=1.25rem, --spacing(9)=2.25rem → same clamp as the rem form
  expect(expand("--spacing(5)", "--spacing(9)")).toBe(
    expand("1.25rem", "2.25rem"),
  )
  expect(expand("--spacing(2)", "--spacing(4)")).toBe(
    "clamp(0.5rem, 0.3725rem + 0.5229vw, 1rem)",
  )
})

// Tailwind rewrites --spacing(n) to var(--spacing)/calc(var(--spacing) * n) BEFORE
// this plugin runs, so the post-Tailwind forms must resolve identically.
test("Tailwind's expanded spacing forms resolve like the raw --spacing(n)", () => {
  expect(
    expand(
      "calc(var(--spacing) * 2)",
      "calc(var(--spacing) * 4)",
    ),
  ).toBe(expand("--spacing(2)", "--spacing(4)"))
  expect(
    expand("var(--spacing)", "calc(var(--spacing) * 2)"),
  ).toBe(expand("--spacing(1)", "--spacing(2)"))
})
