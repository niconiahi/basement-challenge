"use client"

import { NextStudio } from "next-sanity/studio"
import config from "../../../../sanity.config"

// ponytail: sanity.config must stay out of the RSC graph (sanity's swr import
// breaks under the react-server condition), so the config import lives here
export function Studio() {
  return <NextStudio config={config} />
}
