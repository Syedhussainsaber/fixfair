import type { Metadata } from "next";
import ShopPortal from "@/components/ShopPortal";

export const metadata: Metadata = { title: "Shop login | Fixfair (sample site)" };

export default function ShopPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <p className="text-sm font-bold uppercase tracking-[0.16em] text-signal">For repair shops</p>
      <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">See the requests sent to your shop</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">
        Requests live in a sample database in this browser tab. Reloading the page or pressing Reset demo clears them.
      </p>
      <div className="mt-8">
        <ShopPortal />
      </div>
    </main>
  );
}
