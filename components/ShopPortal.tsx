"use client";

import { useCallback, useEffect, useState } from "react";
import { CARS, SHOPS, SYMPTOMS } from "@/lib/catalog";
import { asUser } from "@/lib/db";
import { explainError, getDb, resetDb } from "@/lib/browser-db";
import { DEMO_USERS } from "@/lib/schema";

type ShopId = keyof typeof DEMO_USERS;

interface RequestRow {
  id: number;
  car_id: string;
  symptom_id: string;
  preferred_time: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string;
  status: "new" | "contacted";
  created_at: Date;
}

const shopName = (id: string) => SHOPS.find((s) => s.id === id)?.name ?? id;
const label = (list: { id: string; label: string }[], id: string) => list.find((x) => x.id === id)?.label ?? id;
const timeOf = (d: Date) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

export default function ShopPortal() {
  const [shop, setShop] = useState<ShopId | null>(null);
  return shop ? <Requests shop={shop} onLogout={() => setShop(null)} /> : <Login onLogin={setShop} />;
}

function Login({ onLogin }: { onLogin: (shop: ShopId) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    // Stand-in login for the demo: the two demo accounts are checked here in the browser.
    // On a real project, Supabase Auth would check the password and issue the JWT the database reads.
    const match = (Object.keys(DEMO_USERS) as ShopId[]).find(
      (id) => DEMO_USERS[id].email === email.trim().toLowerCase() && DEMO_USERS[id].password === password,
    );
    if (match) onLogin(match);
    else setError("That email and password don't match either demo shop.");
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form onSubmit={submit} className="rounded-xl border border-line bg-white p-5 sm:p-6" aria-labelledby="login-title" noValidate>
        <h2 id="login-title" className="font-display text-2xl font-bold">
          Shop login
        </h2>
        <label className="mt-4 block text-sm font-semibold">
          Email
          <input
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 block w-full rounded-lg border-2 border-line px-3 py-2.5 font-normal"
          />
        </label>
        <label className="mt-3 block text-sm font-semibold">
          Password
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 block w-full rounded-lg border-2 border-line px-3 py-2.5 font-normal"
          />
        </label>
        <button type="submit" className="mt-5 w-full rounded-lg bg-ink px-5 py-3 font-semibold text-white hover:bg-signal">
          Log in
        </button>
        <p role="alert" className="mt-3 min-h-5 text-sm font-semibold text-bad">
          {error}
        </p>
      </form>

      <section aria-labelledby="demo-logins" className="rounded-xl bg-signal-soft p-5 sm:p-6">
        <h2 id="demo-logins" className="font-display text-xl font-bold">
          Demo logins
        </h2>
        <p className="mt-1 text-sm">Try both. Each shop should only ever see its own requests.</p>
        <ul className="mt-4 space-y-3">
          {(Object.keys(DEMO_USERS) as ShopId[]).map((id) => (
            <li key={id} className="rounded-lg bg-white p-4">
              <p className="font-semibold">{shopName(id)}</p>
              <p className="mt-1 font-mono text-sm">{DEMO_USERS[id].email}</p>
              <p className="font-mono text-sm">{DEMO_USERS[id].password}</p>
              <button
                type="button"
                onClick={() => {
                  setEmail(DEMO_USERS[id].email);
                  setPassword(DEMO_USERS[id].password);
                  setError("");
                }}
                className="mt-2 rounded-md border border-ink px-3 py-1.5 text-sm font-semibold hover:bg-ink hover:text-white"
              >
                Fill in this login
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs">These are sample logins shown on purpose. The login is a stand-in; the database rules do the real checking.</p>
      </section>
    </div>
  );
}

function Requests({ shop, onLogout }: { shop: ShopId; onLogout: () => void }) {
  const userId = DEMO_USERS[shop].userId;
  const other = (Object.keys(DEMO_USERS) as ShopId[]).find((id) => id !== shop)!;
  const [rows, setRows] = useState<RequestRow[] | null>(null);
  const [error, setError] = useState("");
  const [check, setCheck] = useState("");

  const load = useCallback(async () => {
    try {
      const db = await getDb();
      const res = await asUser(db, userId, (tx) =>
        tx.query<RequestRow>(
          "select id, car_id, symptom_id, preferred_time, contact_name, contact_phone, contact_email, status, created_at from public.requests order by created_at desc, id desc",
        ),
      );
      setRows(res.rows);
    } catch (err) {
      setError(explainError(err));
    }
  }, [userId]);

  useEffect(() => {
    // Loading data from the in-browser database when the page opens.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const markContacted = async (id: number) => {
    const db = await getDb();
    await asUser(db, userId, (tx) => tx.query("update public.requests set status = 'contacted' where id = $1", [id]));
    await load();
  };

  const tryOtherShop = async () => {
    const db = await getDb();
    const [read, write] = await asUser(db, userId, async (tx) => [
      await tx.query("select id from public.requests where shop_id = $1", [other]),
      await tx.query("update public.requests set status = 'contacted' where shop_id = $1", [other]),
    ]);
    setCheck(
      `Asked the database for ${shopName(other)}'s requests: ${read.rows.length} rows returned. Tried to change them: ${write.affectedRows ?? 0} rows changed.`,
    );
  };

  const reset = async () => {
    await resetDb();
    setCheck("");
    await load();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold">{shopName(shop)}: requests</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={reset} className="rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold hover:border-ink">
            Reset demo
          </button>
          <button type="button" onClick={onLogout} className="rounded-lg bg-ink px-3 py-2 text-sm font-semibold text-white hover:bg-signal">
            Log out
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-bad-soft p-3 font-semibold text-bad">
          {error}
        </p>
      )}

      {rows === null && !error && <p className="mt-6 text-ink-soft">Starting the sample database in your browser…</p>}
      {rows?.length === 0 && (
        <p className="mt-6 rounded-xl border border-dashed border-line bg-white p-6 text-center text-ink-soft">
          No requests for {shopName(shop)} yet. Send one from the price guide, then come back.
        </p>
      )}
      {rows && rows.length > 0 && (
        <ul className="mt-6 space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="rounded-xl border border-line bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">
                    {label(CARS, r.car_id)}: {label(SYMPTOMS, r.symptom_id)}
                  </p>
                  <p className="text-sm text-ink-soft">
                    Request #{r.id} · sent {timeOf(new Date(r.created_at))} · prefers the {r.preferred_time}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-bold uppercase ${r.status === "new" ? "bg-signal-soft text-signal" : "bg-ok-soft text-ok"}`}
                >
                  {r.status}
                </span>
              </div>
              <p className="mt-2 text-sm">
                {r.contact_name} · {r.contact_phone} · {r.contact_email} <span className="text-ink-soft">(sample contact)</span>
              </p>
              {r.status === "new" && (
                <button
                  type="button"
                  onClick={() => markContacted(r.id)}
                  className="mt-3 rounded-md border border-ink px-3 py-1.5 text-sm font-semibold hover:bg-ink hover:text-white"
                >
                  Mark contacted
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <section aria-labelledby="security-check" className="mt-8 rounded-xl bg-asphalt p-5 text-white sm:p-6">
        <h3 id="security-check" className="font-display text-lg font-bold">
          Security check
        </h3>
        <p className="mt-1 text-sm text-white/80">
          Ask the database for {shopName(other)}&apos;s requests while logged in as {shopName(shop)}. The row-level security rules should
          return nothing and change nothing.
        </p>
        <button type="button" onClick={tryOtherShop} className="mt-3 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-ink hover:bg-signal-soft">
          Try to read and change {shopName(other)}&apos;s requests
        </button>
        <p role="status" aria-live="polite" className="mt-3 min-h-5 text-sm font-semibold">
          {check}
        </p>
      </section>
    </div>
  );
}
