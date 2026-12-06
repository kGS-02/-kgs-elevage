"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { formatDate } from "@/lib/format";

type Req = { id: string; phone: string; created_at: string };

export default function PasswordsTab() {
  const [rows, setRows] = useState<Req[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [temp, setTemp] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const db = getSupabase();
    const { data, error } = await db.from("password_requests").select("id,phone,created_at")
      .eq("status", "open").order("created_at", { ascending: false }).limit(50);
    if (error) return setMsg(error.message);
    const list = (data ?? []) as Req[];
    setRows(list);
    if (list.length) {
      const { data: ps } = await db.from("profiles").select("phone,full_name").in("phone", list.map((r) => r.phone));
      setNames(Object.fromEntries((ps ?? []).map((p) => [p.phone as string, p.full_name as string])));
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const wa = (phone: string, text: string) => `https://wa.me/${phone.slice(1)}?text=${encodeURIComponent(text)}`;

  async function reset(r: Req) {
    if (!window.confirm(`Le propriétaire du ${r.phone} a-t-il confirmé la demande sur WhatsApp ? Un mot de passe provisoire va être créé.`)) return;
    const { data: { session } } = await getSupabase().auth.getSession();
    const res = await fetch("/api/admin/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token ?? ""}` },
      body: JSON.stringify({ phone: r.phone, requestId: r.id }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) return setMsg(body.error ?? "Échec de la réinitialisation.");
    setTemp((t) => ({ ...t, [r.id]: body.password }));
    setMsg("");
  }
  async function dismiss(r: Req) {
    const { error } = await getSupabase().from("password_requests").update({ status: "dismissed" }).eq("id", r.id);
    if (error) return setMsg(error.message);
    load();
  }

  return (
    <div>
      {msg && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{msg}</p>}
      {rows.length === 0 && <p className="text-sm text-gray-600">Aucune demande en attente.</p>}
      <ul className="space-y-3">
        {rows.map((r) => (
          <li key={r.id} className="rounded-2xl bg-white p-4 shadow-sm">
            <p className="font-semibold">{names[r.phone] ?? "Compte introuvable"}</p>
            <p className="text-sm text-gray-600">{r.phone} · {formatDate(r.created_at)}</p>
            {temp[r.id] ? (
              <div className="mt-3 rounded-xl bg-amber-50 p-3 text-sm">
                <p>Mot de passe provisoire : <strong className="select-all font-mono">{temp[r.id]}</strong></p>
                <a
                  href={wa(r.phone, `Bonjour, voici votre mot de passe provisoire KGS ÉLEVAGE : ${temp[r.id]}\nConnectez-vous puis changez-le dans « Mon compte ».`)}
                  target="_blank" rel="noopener noreferrer"
                  className="mt-2 inline-block rounded-lg bg-field px-3 py-2 text-xs font-semibold text-white"
                >
                  L’envoyer sur WhatsApp
                </a>
              </div>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                <a
                  href={wa(r.phone, "Bonjour, vous avez demandé la réinitialisation de votre mot de passe KGS ÉLEVAGE. Pouvez-vous confirmer que c’est bien vous ?")}
                  target="_blank" rel="noopener noreferrer" className="rounded-lg bg-gray-100 px-3 py-2"
                >
                  1. Confirmer sur WhatsApp
                </a>
                <button onClick={() => reset(r)} className="rounded-lg bg-field px-3 py-2 text-white">2. Réinitialiser</button>
                <button onClick={() => dismiss(r)} className="rounded-lg bg-gray-100 px-3 py-2">Ignorer</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
