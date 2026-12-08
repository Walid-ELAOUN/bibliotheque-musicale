export default function PublicLoading() {
  return (
    <div className="container-page py-14 sm:py-20">
      <div className="mx-auto flex max-w-3xl flex-col items-center">
        <div className="h-3 w-28 animate-pulse rounded-full bg-gold-200" />
        <div className="mt-6 h-14 w-full max-w-xl animate-pulse rounded-2xl bg-cream-300/70" />
        <div className="mt-4 h-5 w-2/3 animate-pulse rounded-full bg-cream-300/60" />
        <div className="mt-8 h-14 w-full max-w-xl animate-pulse rounded-2xl bg-cream-300/60" />
      </div>
      <div className="mt-16 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-5">
        {Array.from({ length: 10 }).map((_, index) => (
          <div key={index} className="animate-pulse">
            <div className="aspect-[4/5] rounded-[1.4rem] bg-cream-300/60" />
            <div className="mt-4 h-4 w-3/4 rounded-full bg-cream-300/70" />
            <div className="mt-2 h-2.5 w-1/2 rounded-full bg-cream-300/50" />
          </div>
        ))}
      </div>
    </div>
  );
}
