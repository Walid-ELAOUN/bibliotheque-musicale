export default function ArtistLoading() {
  return (
    <div className="container-page py-10 sm:py-14">
      <div className="h-3 w-40 animate-pulse rounded-full bg-cream-300/70" />
      <div className="mt-8 grid gap-8 md:grid-cols-[290px_1fr] md:gap-12">
        <div className="mx-auto aspect-[4/5] w-full max-w-[250px] animate-pulse rounded-[1.6rem] bg-cream-300/60 md:mx-0 md:max-w-none" />
        <div className="animate-pulse">
          <div className="h-3 w-16 rounded-full bg-gold-200" />
          <div className="mt-5 h-16 w-3/4 rounded-2xl bg-cream-300/70" />
          <div className="mt-6 h-4 w-48 rounded-full bg-cream-300/60" />
          <div className="mt-6 h-4 w-full max-w-xl rounded-full bg-cream-300/50" />
          <div className="mt-2 h-4 w-5/6 max-w-xl rounded-full bg-cream-300/50" />
        </div>
      </div>
      <div className="mt-12 h-px bg-ink-900/8" />
      <div className="mt-10 animate-pulse">
        <div className="h-10 w-64 rounded-xl bg-cream-300/60" />
        <div className="mt-8 space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="h-14 rounded-xl bg-cream-300/40" />
          ))}
        </div>
      </div>
    </div>
  );
}
