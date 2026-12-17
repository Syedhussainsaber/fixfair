// Security tests: these run the real schema in Postgres and act as a visitor, shop A and shop B.

import { beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import type { PGlite } from "@electric-sql/pglite";
import { asUser, asVisitor, openDatabase, sendRequest } from "./db.ts";
import { DEMO_USERS } from "./schema.ts";

const A = DEMO_USERS.northside.userId; // shop A: Northside
const B = DEMO_USERS.harbor.userId; // shop B: Harbor
const toA = { shopId: "northside", carId: "compact-2016", symptomId: "brake-squeal", preferredTime: "morning" } as const;

let db: PGlite;
beforeEach(async () => {
  db = await openDatabase();
});

const count = async (rows: Promise<{ rows: unknown[] }>) => (await rows).rows.length;

describe("visitor", () => {
  it("can send a request", async () => {
    await asVisitor(db, (tx) => sendRequest(tx, toA));
    const total = await db.query<{ n: number }>("select count(*)::int as n from public.requests");
    assert.equal(total.rows[0].n, 1);
  });

  it("cannot read any request, even one it just sent", async () => {
    await asVisitor(db, (tx) => sendRequest(tx, toA));
    // Visitors were never granted SELECT, so Postgres refuses the read before RLS is even checked.
    await assert.rejects(asVisitor(db, (tx) => tx.query("select * from public.requests")), /permission denied/);
  });

  it("cannot store a real contact instead of the preset sample", async () => {
    await assert.rejects(
      asVisitor(db, (tx) =>
        tx.query("insert into public.requests (shop_id, car_id, symptom_id, preferred_time, contact_email) values ('northside','compact-2016','no-start','morning','me@real.com')"),
      ),
      /permission denied/,
    );
  });

  it("cannot change a request's status", async () => {
    await asVisitor(db, (tx) => sendRequest(tx, toA));
    await assert.rejects(asVisitor(db, (tx) => tx.query("update public.requests set status = 'contacted'")), /permission denied/);
  });
});

describe("shops", () => {
  beforeEach(async () => {
    await asVisitor(db, (tx) => sendRequest(tx, toA));
  });

  it("shop A reads its own request", async () => {
    assert.equal(await asUser(db, A, (tx) => count(tx.query("select * from public.requests"))), 1);
  });

  it("shop B cannot read shop A's request", async () => {
    assert.equal(await asUser(db, B, (tx) => count(tx.query("select * from public.requests"))), 0);
    assert.equal(await asUser(db, B, (tx) => count(tx.query("select * from public.requests where shop_id = 'northside'"))), 0);
  });

  it("shop B cannot change shop A's request", async () => {
    const res = await asUser(db, B, (tx) => tx.query("update public.requests set status = 'contacted'"));
    assert.equal(res.affectedRows, 0);
    const row = await db.query<{ status: string }>("select status from public.requests");
    assert.equal(row.rows[0].status, "new");
  });

  it("shop A can mark its own request contacted", async () => {
    const res = await asUser(db, A, (tx) => tx.query("update public.requests set status = 'contacted'"));
    assert.equal(res.affectedRows, 1);
  });

  it("shop A cannot move its request to shop B", async () => {
    await assert.rejects(asUser(db, A, (tx) => tx.query("update public.requests set shop_id = 'harbor'")), /permission denied/);
  });

  it("nobody can delete a request", async () => {
    await assert.rejects(asUser(db, A, (tx) => tx.query("delete from public.requests")), /permission denied/);
  });

  it("each shop sees only its own membership", async () => {
    const rows = await asUser(db, B, (tx) => tx.query<{ shop_id: string }>("select shop_id from public.shop_members"));
    assert.deepEqual(rows.rows.map((r) => r.shop_id), ["harbor"]);
  });
});

describe("rate limit", () => {
  it("allows 10 requests in 10 minutes and refuses the 11th", async () => {
    for (let i = 0; i < 10; i++) await asVisitor(db, (tx) => sendRequest(tx, toA));
    await assert.rejects(asVisitor(db, (tx) => sendRequest(tx, toA)), /Too many requests/);
  });
});

describe("row-level security is on", () => {
  it("for every table", async () => {
    const res = await db.query<{ relname: string; relrowsecurity: boolean }>(
      "select relname, relrowsecurity from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' order by relname",
    );
    assert.deepEqual(res.rows, [
      { relname: "requests", relrowsecurity: true },
      { relname: "shop_members", relrowsecurity: true },
      { relname: "shops", relrowsecurity: true },
    ]);
  });
});
