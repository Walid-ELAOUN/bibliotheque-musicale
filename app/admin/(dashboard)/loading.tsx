export default function AdminLoading() {
  return (
    <div className="animate-pulse">
      <div className="border-b border-ink-900/8 pb-6">
        <div className="h-2.5 w-24 rounded bg-ink-900/10" />
        <div className="mt-4 h-9 w-64 max-w-full rounded-lg bg-ink-900/10" />
        <div className="mt-3 h-3 w-96 max-w-full rounded bg-ink-900/[0.07]" />
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-[132px] rounded-2xl border border-ink-900/8 bg-cream-50"
          >
            <div className="space-y-3 p-5">
              <div className="h-2 w-20 rounded bg-ink-900/10" />
              <div className="h-8 w-28 rounded bg-ink-900/10" />
              <div className="h-2.5 w-36 rounded bg-ink-900/[0.07]" />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <div className="h-[380px] rounded-2xl border border-ink-900/8 bg-cream-50" />
        <div className="h-[280px] rounded-2xl border border-ink-900/8 bg-cream-50" />
      </div>
    </div>
  );
}
