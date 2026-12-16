import PriceGuide from "@/components/PriceGuide";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <p className="text-sm font-bold uppercase tracking-[0.16em] text-signal">Sample car-repair price guide</p>
      <h1 className="mt-2 max-w-2xl font-display text-3xl font-extrabold leading-tight sm:text-5xl">
        Know the fair price before you call a shop.
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-ink-soft">
        Pick your car and what it&apos;s doing. See what usually causes it, and what parts and labor should cost.
      </p>
      <div className="mt-8">
        <PriceGuide />
      </div>
    </main>
  );
}
