// Structural prop type so every query's inline category shape fits.
export function CategoryChip({
  category,
}: {
  category: { title: string | null }
}) {
  return (
    <span className="chip text-label">
      {category.title}
    </span>
  )
}
