"use client";

import Link from "next/link";
import { useState } from "react";
import { SHOPS } from "@/lib/catalog";
import { asVisitor, sendRequest } from "@/lib/db";
import { explainError, getDb } from "@/lib/browser-db";

const TIMES = [
  { id: "morning", label: "Morning", hint: "8am – 12pm" },
  { id: "afternoon", label: "Afternoon", hint: "1pm – 5pm" },
] as const;

export const SAMPLE_CONTACT = { name: "Alex Sample", phone: "(555) 010-0123", email: "alex@example.com" };

export default function RequestForm({ carId, symptomId }: { carId: string; symptomId: string }) {
  const [shopId, setShopId] = useState(SHOPS[0].id);
  const [time, setTime] = useState<(typeof TIMES)[number]["id"]>("morning");
  const [state, setState] = useState<{ kind: "idle" | "sending" | "sent" | "error"; message?: string }>({ kind: "idle" });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState({ kind: "sending" });
    try {
      const db = await getDb();
      await asVisitor(db, (tx) => sendRequest(tx, { shopId, carId, symptomId, preferredTime: time }));
      const shop = SHOPS.find((s) => s.id === shopId)!;
      setState({ kind: "sent", message: `Sent to ${shop.name}.` });
    } catch (err) {
      setState({ kind: "error", message: explainError(err) });
    }
  };

  return (
    <section
      aria-labelledby="request-title"
      className="rounded-xl border border-line bg-white p-5 sm:p-6"
      // Start the sample database as soon as someone heads for the form, so sending feels instant.
      onPointerEnter={() => void getDb()}
      onFocus={() => void getDb()}
      onTouchStart={() => void getDb()}
    >
      <h2 id="request-title" className="font-display text-2xl font-bold">
        Request a shop
      </h2>
      <p className="mt-1 text-ink-soft">Send this repair to a shop. They see your car, the problem and when you can bring it in.</p>

      <form onSubmit={submit} className="mt-5 grid gap-5 md:grid-cols-2">
        <Pick legend="Shop" name="shop" value={shopId} onChange={setShopId} options={SHOPS.map((s) => ({ id: s.id, label: s.name, hint: s.area }))} />
        <Pick
          legend="Preferred time"
          name="time"
          value={time}
          onChange={(v) => setTime(v as typeof time)}
          options={TIMES.map((t) => ({ id: t.id, label: t.label, hint: t.hint }))}
        />

        <div className="rounded-lg bg-paper p-4 text-sm md:col-span-2">
          <p className="font-semibold">Contact details (sample, can&apos;t be changed)</p>
          <p className="mt-1 text-ink-soft">
            {SAMPLE_CONTACT.name} · {SAMPLE_CONTACT.phone} · {SAMPLE_CONTACT.email}
          </p>
          <p className="mt-1 text-xs text-ink-soft">This public demo never asks for your real name, phone or email.</p>
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={state.kind === "sending"}
            className="w-full rounded-lg bg-signal px-5 py-3 font-semibold text-white hover:bg-ink disabled:opacity-60 sm:w-auto"
          >
            {state.kind === "sending" ? "Sending…" : "Send request"}
          </button>
          <p role="status" aria-live="polite" className="mt-3 min-h-6 text-sm">
            {state.kind === "sent" && (
              <span className="font-semibold text-ok">
                {state.message} See it as the shop:{" "}
                <Link href="/shop" className="underline">
                  shop login
                </Link>
                .
              </span>
            )}
            {state.kind === "error" && <span className="font-semibold text-bad">{state.message}</span>}
            {state.kind === "sending" && <span className="text-ink-soft">Starting the sample database in your browser…</span>}
          </p>
        </div>
      </form>
    </section>
  );
}

function Pick(props: {
  legend: string;
  name: string;
  value: string;
  onChange: (id: string) => void;
  options: { id: string; label: string; hint: string }[];
}) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{props.legend}</legend>
      <div className="grid gap-2">
        {props.options.map((o) => (
          <label
            key={o.id}
            className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border-2 border-line px-4 py-3 has-[:checked]:border-ink has-[:checked]:bg-signal-soft has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-signal"
          >
            <input type="radio" name={props.name} value={o.id} checked={props.value === o.id} onChange={() => props.onChange(o.id)} className="sr-only" />
            <span className="font-semibold">{o.label}</span>
            <span className="text-sm text-ink-soft">{o.hint}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
