"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { logAdmin } from "@/lib/adminLog";
import { formatDate } from "@/lib/format";

type Row = {
  id: string; reason: string; details: string | null; status: string; decision: string | null; created_at: string;
  listing_id: string | null;
  listing?: { title: string } | null; reporter?: { full_name: string } | null; reported?: { full_name: string } | null;
};

export default function ReportsTab({ uid, onChange }: { uid: string; onChange: () => void }) {
  const [status, setStatus] = useState("open");
  const [rows, setRows] = useState<Row[]>([]);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await getSupabase().from("reports")
      .select("id,reason,details,status,decision,created_at,listing_id,listing:listings(title),reporter:profiles!reporter_id(full_name),reported:profiles!reported_user_id(full_name)")
      .eq("status", status).order("created_at", { ascending: false }).limit(50);
    if (error) setMsg(error.message); else setRows((data ?? []) as unknown as Row[]);
  }, [status]);
  useEffect(() => { load(); }, [load]);

  async function decide(r: Row, next: string, askDecision: boolean, removeListing = false) {
    const decision = askDecision ? window.prompt("Décision (visible dans le suivi) :") : null;
    if (askDecision && !decision) return;
    const db = getSupabase();
    if (removeListing && r.listing_id) {
      const { error } = await db.from("listings").update({ status: "removed" }).eq("id", r.listing_id);
      if (error) return setMsg(error.message);
      await logAdmin(uid, "listing_removed_after_report", "listings", r.listing_id, { report: r.id });
    }
    const { error } = await db.from("reports").update({
      status: next, decision, handled_by: uid, handled_at: new Date().toISOString(),
    }).eq("id", r.id);
    if (error) return setMsg(error.message);
    await logAdmin(uid, `report_${next}`, "reports", r.id, { decision });
    setMsg(""); load(); onChange();
  }

  return (
    <div>
      <select value={status} onChange={(e) => setStatus(e.target.value)} className="input !w-auto !py-2" aria-label="Statut">
        <option value="open">Ouverts</option><option value="reviewing">En cours</option>
        <option value="resolved">Traités</option><option value="dismissed">Sans suite</option>
      </select>
      {msg && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{msg}</p>}
      {rows.length === 0 && <p className="mt-4 text-sm text-gray-600">Aucun signalement dans ce statut.</p>}
      <ul className="mt-4 space-y-3">
        {rows.map((r) => (
          <li key={r.id} className="rounded-2xl bg-white p-4 shadow-sm">
            <p className="font-semibold">{r.reason}</p>
            {r.details && <p className="mt-1 text-sm text-gray-700">{r.details}</p>}
            <p className="mt-1 text-xs text-gray-500">
              {formatDate(r.created_at)} · par {r.reporter?.full_name ?? "—"}
              {r.listing ? ` · annonce : ${r.listing.title}` : ""}{r.reported ? ` · utilisateur : ${r.reported.full_name}` : ""}
            </p>
            {r.decision && <p className="mt-1 text-xs text-gray-600">Décision : {r.decision}</p>}
            {(r.status === "open" || r.status === "reviewing") && (
              <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                {r.status === "open" && <button onClick={() => decide(r, "reviewing", false)} className="rounded-lg bg-gray-100 px-3 py-2">Examiner</button>}
                {r.listing_id && <button onClick={() => decide(r, "resolved", true, true)} className="rounded-lg bg-red-50 px-3 py-2 text-red-700">Retirer l’annonce et clôturer</button>}
                <button onClick={() => decide(r, "resolved", true)} className="rounded-lg bg-field px-3 py-2 text-white">Clôturer</button>
                <button onClick={() => decide(r, "dismissed", true)} className="rounded-lg bg-gray-100 px-3 py-2">Sans suite</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
