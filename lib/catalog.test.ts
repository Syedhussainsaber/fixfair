import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CARS, SHOPS, SYMPTOMS, estimate, formatUSD } from "./catalog.ts";

describe("catalog", () => {
  it("has 5 cars, 6 symptoms and 2 shops with unique ids", () => {
    assert.equal(CARS.length, 5);
    assert.equal(SYMPTOMS.length, 6);
    assert.equal(SHOPS.length, 2);
    for (const list of [CARS, SYMPTOMS, SHOPS]) {
      assert.equal(new Set(list.map((x) => x.id)).size, list.length);
    }
  });
});

describe("estimate", () => {
  it("works out the baseline car exactly", () => {
    // 2016 compact sedan, brakes: parts $120-$260, 1.5 h at $120-$160 an hour.
    const e = estimate("compact-2016", "brake-squeal");
    assert.equal(e.partsLow, 120);
    assert.equal(e.partsHigh, 260);
    assert.equal(e.laborHours, 1.5);
    assert.equal(e.laborLow, 180);
    assert.equal(e.laborHigh, 240);
    assert.equal(e.totalLow, 300);
    assert.equal(e.totalHigh, 500);
  });

  it("scales parts and labor for a bigger vehicle and rounds to $10", () => {
    // Pickup: parts x1.3, labor x1.25. Brakes: 1.5 h x 1.25 = 1.875 h, shown as 1.9 h.
    const e = estimate("pickup-2014", "brake-squeal");
    assert.equal(e.partsLow, 160); // 156 rounds to 160
    assert.equal(e.partsHigh, 340); // 338 rounds to 340
    assert.equal(e.laborHours, 1.9);
    assert.equal(e.laborLow, 230); // 1.9 x 120 = 228
    assert.equal(e.laborHigh, 300); // 1.9 x 160 = 304
    assert.equal(e.totalLow, 390);
    assert.equal(e.totalHigh, 640);
  });

  it("totals are the sum of the parts and labor shown, for every car and symptom", () => {
    for (const car of CARS) {
      for (const symptom of SYMPTOMS) {
        const e = estimate(car.id, symptom.id);
        assert.equal(e.totalLow, e.partsLow + e.laborLow);
        assert.equal(e.totalHigh, e.partsHigh + e.laborHigh);
        assert.ok(e.totalLow < e.totalHigh, `${car.id} / ${symptom.id}: low must be below high`);
        assert.equal(e.totalLow % 10, 0);
        assert.equal(e.totalHigh % 10, 0);
      }
    }
  });

  it("rejects unknown ids instead of guessing a price", () => {
    assert.throws(() => estimate("spaceship", "brake-squeal"), /Unknown car/);
    assert.throws(() => estimate("compact-2016", "squeaky-door"), /Unknown symptom/);
  });
});

describe("formatUSD", () => {
  it("adds a dollar sign and thousands separator", () => {
    assert.equal(formatUSD(640), "$640");
    assert.equal(formatUSD(1240), "$1,240");
  });
});
