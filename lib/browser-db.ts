"use client";

// One database per browser tab. It lives only in memory: reloading the page or pressing
// "Reset demo" starts again from the two sample shops and no requests.

import type { PGlite } from "@electric-sql/pglite";
import { openDatabase } from "./db.ts";

let current: Promise<PGlite> | null = null;

export function getDb(): Promise<PGlite> {
  current ??= openDatabase();
  return current;
}

export async function resetDb(): Promise<void> {
  const old = current;
  current = null;
  if (old) await (await old).close();
}

/** Human-readable message for a database error, without leaking internals. */
export function explainError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes("Too many requests")) return "Too many requests. The demo allows 10 every 10 minutes. Reload the page to start over.";
  if (msg.includes("permission denied")) return "The database refused this: permission denied.";
  return "Something went wrong. Please try again.";
}
