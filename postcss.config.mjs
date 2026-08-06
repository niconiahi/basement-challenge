import { fileURLToPath } from "node:url"

// absolute path — Turbopack resolves plugin keys from its build-chunk dir, not
// the project root, so a relative "./postcss/fluid.mjs" is not found
const fluid = fileURLToPath(
  new URL("./postcss/fluid.mjs", import.meta.url),
)

const config = {
  plugins: {
    // must run AFTER Tailwind: it bundles @imports and expands @theme, so the
    // fluid() calls inside the component/theme files only exist post-Tailwind
    "@tailwindcss/postcss": {},
    [fluid]: {},
  },
}

export default config
