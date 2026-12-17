"use client";

import { useState } from "react";
import RequestForm from "./RequestForm";
import { CARS, LABOR_RATE_HIGH, LABOR_RATE_LOW, SYMPTOMS, estimate, formatUSD } from "@/lib/catalog";

export default function PriceGuide() {
  const [carId, setCarId] = useState(CARS[0].id);
  const [symptomId, setSymptomId] = useState(SYMPTOMS[0].id);
  const e = estimate(carId, symptomId);

  return (
    <div className="space-y-8">
    <div className="grid gap-6 lg:grid-cols-[1fr_420px] lg:items-start">
      <form className="space-y-6" aria-label="Price guide" onSubmit={(ev) => ev.preventDefault()}>
        <Choices legend="1. Your car" name="car" value={carId} onChange={setCarId} options={CARS.map((c) => ({ id: c.id, label: c.label }))} />
        <Choices
          legend="2. What's happening"
          name="symptom"
          value={symptomId}
          onChange={setSymptomId}
          options={SYMPTOMS.map((s) => ({ id: s.id, label: s.label }))}
        />
      </form>

      <section aria-labelledby="estimate-title" className="rounded-xl border-2 border-ink bg-white p-5 sm:p-6 lg:sticky lg:top-6">
        <p className="text-sm font-semibold text-ink-soft">{e.car.label}</p>
        <h2 id="estimate-title" className="mt-1 font-display text-2xl font-bold">
          {e.symptom.repair}
        </h2>
        <p className="mt-3">{e.symptom.explanation}</p>
        <p className="mt-2 text-sm text-ink-soft">
          <span className="font-semibold text-ink">A shop checks first:</span> {e.symptom.checkFirst}
        </p>

        <div className="mt-5 rounded-lg bg-signal-soft p-4">
          <p className="text-sm font-semibold">Fair price range</p>
          <output aria-live="polite" className="mt-1 block font-display text-4xl font-extrabold tabular-nums">
            {formatUSD(e.totalLow)} – {formatUSD(e.totalHigh)}
          </output>
        </div>

        <dl className="mt-4 divide-y divide-line text-sm">
          <Row label="Parts" value={`${formatUSD(e.partsLow)} – ${formatUSD(e.partsHigh)}`} />
          <Row
            label={`Labor, ${e.laborHours} h at ${formatUSD(LABOR_RATE_LOW)}–${formatUSD(LABOR_RATE_HIGH)}/h`}
            value={`${formatUSD(e.laborLow)} – ${formatUSD(e.laborHigh)}`}
          />
        </dl>
        <p className="mt-4 text-xs text-ink-soft">Made-up sample prices. A real shop confirms the price after looking at the car.</p>
      </section>
    </div>
    <RequestForm carId={carId} symptomId={symptomId} />
    </div>
  );
}

function Choices(props: {
  legend: string;
  name: string;
  value: string;
  onChange: (id: string) => void;
  options: { id: string; label: string }[];
}) {
  return (
    <fieldset>
      <legend className="mb-3 font-display text-lg font-bold">{props.legend}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {props.options.map((o) => (
          <label
            key={o.id}
            className="flex min-h-12 cursor-pointer items-center rounded-lg border-2 border-line bg-white px-4 py-2 font-semibold transition has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-signal"
          >
            <input
              type="radio"
              name={props.name}
              value={o.id}
              checked={props.value === o.id}
              onChange={() => props.onChange(o.id)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-2">
      <dt className="text-ink-soft">{label}</dt>
      <dd className="shrink-0 font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
