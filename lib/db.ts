// Opens a Postgres database (PGlite) and runs queries as a visitor or as a logged-in shop,
// the same way Supabase's API does: switch to the anon/authenticated role and set the JWT claims
// for one transaction only, so the row-level security rules decide what each query can see.

import type { PGlite, Transaction } from "@electric-sql/pglite";
import { LOCAL_SHIM_SQL, SCHEMA_SQL, SEED_SQL } from "./schema.ts";

export async function openDatabase(): Promise<PGlite> {
  const { PGlite } = await import("@electric-sql/pglite");
  const db = new PGlite();
  await db.exec(LOCAL_SHIM_SQL + SCHEMA_SQL + SEED_SQL);
  return db;
}

export function asVisitor<T>(db: PGlite, fn: (tx: Transaction) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.exec("set local role anon");
    return fn(tx);
  });
}

export function asUser<T>(db: PGlite, userId: string, fn: (tx: Transaction) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: userId, role: "authenticated" })]);
    await tx.exec("set local role authenticated");
    return fn(tx);
  });
}

export interface NewRequest {
  shopId: string;
  carId: string;
  symptomId: string;
  preferredTime: "morning" | "afternoon";
}

/** Insert without reading the row back: visitors are not allowed to read requests. */
export const sendRequest = (tx: Transaction, r: NewRequest) =>
  tx.query("insert into public.requests (shop_id, car_id, symptom_id, preferred_time) values ($1, $2, $3, $4)", [
    r.shopId,
    r.carId,
    r.symptomId,
    r.preferredTime,
  ]);
