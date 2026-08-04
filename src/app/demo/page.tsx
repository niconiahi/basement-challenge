// Throwaway kit demo (issue 03) — deleted by the pages spec.

const types = [
  "text-display",
  "text-heading",
  "text-title",
  "text-lede",
  "text-body",
  "text-body-strong",
  "text-ui",
  "text-ui-strong",
  "text-mono-label",
  "text-label",
]

const colors = [
  "bg-black",
  "bg-white",
  "bg-grey-dark",
  "bg-grey",
  "bg-grey-light",
  "bg-accent",
]

const spaces = [
  "w-gutter",
  "w-grid",
  "w-card",
  "w-fluid-sm",
  "w-fluid-md",
  "w-fluid-lg",
  "w-fluid-xl",
  "w-fluid-2xl",
]

export default function DemoPage() {
  return (
    <main className="bg-white text-black px-gutter py-fluid-lg flex flex-col gap-fluid-lg">
      <section className="flex flex-col gap-fluid-sm">
        {types.map((t) => (
          <p key={t} className={t}>
            {t} — Knowledge Is Meant to Be Shared
          </p>
        ))}
      </section>
      <section className="flex gap-grid flex-wrap">
        {colors.map((c) => (
          <div
            key={c}
            className="flex flex-col gap-grid items-center"
          >
            <div
              className={`${c} size-24 border border-grey-light`}
            />
            <span className="text-label">{c}</span>
          </div>
        ))}
      </section>
      <section className="flex flex-col gap-grid">
        {spaces.map((s) => (
          <div
            key={s}
            className="flex items-center gap-grid"
          >
            <span className="text-mono-label w-24">
              {s}
            </span>
            <div className={`${s} h-4 bg-accent`} />
          </div>
        ))}
        <div className="flex items-center gap-grid">
          <span className="text-mono-label w-24">
            content
          </span>
          <div className="max-w-content h-4 w-full bg-accent" />
        </div>
      </section>
    </main>
  )
}
