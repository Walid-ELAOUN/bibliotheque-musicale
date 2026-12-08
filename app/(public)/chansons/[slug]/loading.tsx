export default function SongLoading() {
  return (
    <div className="container-page py-8 sm:py-10">
      <div className="h-3 w-56 animate-pulse rounded-full bg-cream-300/70" />
      <div className="mt-8 animate-pulse">
        <div className="h-3 w-24 rounded-full bg-cream-300/60" />
        <div className="mt-4 h-14 w-2/3 max-w-lg rounded-2xl bg-cream-300/70" />
        <div className="mt-4 flex gap-3">
          <div className="h-6 w-24 rounded-full bg-cream-300/50" />
          <div className="h-6 w-32 rounded-full bg-cream-300/50" />
        </div>
      </div>
      <div className="mt-8 h-[65vh] animate-pulse rounded-2xl border border-ink-900/10 bg-cream-300/35" />
    </div>
  );
}
