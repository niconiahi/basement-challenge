// Reorder posts so each 3-wide row is visually uniform: emit full triples
// alternating cover / no-cover, then merge whatever's left (cover first) into
// the trailing rows. Assumes 3 columns — below that breakpoint the grid still
// flows in this order, just wrapped tighter.
export function orderByCover<T extends { cover?: unknown }>(
  posts: T[],
): T[] {
  const cover = posts.filter((p) => p.cover)
  const plain = posts.filter((p) => !p.cover)
  const groups = [cover, plain]
  const rows: T[] = []
  // full triples, alternating between the two groups
  for (
    let i = 0;
    cover.length >= 3 || plain.length >= 3;
    i++
  ) {
    const g = groups[i % 2]
    if (g.length >= 3) rows.push(...g.splice(0, 3))
  }
  // leftovers (<3 of each): cover first, then plain
  return [...rows, ...cover, ...plain]
}
