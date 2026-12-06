"use client";

import { useState } from "react";
import { getSupabase } from "@/lib/supabase";

export default function ChangePassword() {
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg("");
    const form = e.currentTarget;
    const f = new FormData(form);
    const pw = String(f.get("pw") ?? "");
    if (pw.length < 8) { setOk(false); return setMsg("Au moins 8 caractères."); }
    if (pw !== f.get("pw2")) { setOk(false); return setMsg("Les mots de passe ne correspondent pas."); }
    const { error } = await getSupabase().auth.updateUser({ password: pw });
    setOk(!error);
    setMsg(error ? "Changement impossible : " + error.message : "Mot de passe modifié.");
    if (!error) form.reset();
  }

  return (
    <form onSubmit={onSubmit} className="mt-5 space-y-3 rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="font-display text-lg font-bold">Changer mon mot de passe</h2>
      <label className="block text-sm font-medium">Nouveau mot de passe
        <input name="pw" type="password" required minLength={8} autoComplete="new-password" className="input mt-1" />
      </label>
      <label className="block text-sm font-medium">Confirmer
        <input name="pw2" type="password" required autoComplete="new-password" className="input mt-1" />
      </label>
      {msg && <p role="status" className={`text-sm ${ok ? "text-field" : "text-red-700"}`}>{msg}</p>}
      <button type="submit" className="btn-gold">Changer</button>
    </form>
  );
}
