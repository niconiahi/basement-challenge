export function orderByCover<T extends { cover?: unknown }>(
  posts: T[],
): T[] {
  const cover = posts.filter((p) => p.cover)
  const plain = posts.filter((p) => !p.cover)
  const groups = [cover, plain]
  const rows: T[] = []
  for (
    let i = 0;
    cover.length >= 3 || plain.length >= 3;
    i++
  ) {
    const g = groups[i % 2]
    if (g.length >= 3) rows.push(...g.splice(0, 3))
  }
  return [...rows, ...cover, ...plain]
}
