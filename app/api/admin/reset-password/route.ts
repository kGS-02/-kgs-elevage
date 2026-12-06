import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { randomInt } from "crypto";

// Réinitialisation d'un mot de passe par un administrateur.
// La clé SUPABASE_SECRET_KEY reste côté serveur (jamais dans le navigateur).
export const dynamic = "force-dynamic";

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const noStore = { "Cache-Control": "no-store" };

export async function POST(req: Request) {
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) return NextResponse.json({ error: "Clé serveur non configurée." }, { status: 500, headers: noStore });

  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ error: "Non connecté." }, { status: 401, headers: noStore });

  // 1. L'appelant est-il administrateur ? Vérifié avec son propre jeton (règles RLS).
  const asUser = createClient(URL_, ANON, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: isAdmin } = await asUser.rpc("is_admin");
  if (isAdmin !== true) return NextResponse.json({ error: "Accès refusé." }, { status: 403, headers: noStore });
  const { data: me } = await asUser.auth.getUser(token);

  const body = await req.json().catch(() => ({}));
  const phone = typeof body.phone === "string" ? body.phone : "";
  const requestId = typeof body.requestId === "string" ? body.requestId : null;
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) return NextResponse.json({ error: "Numéro invalide." }, { status: 400, headers: noStore });

  // 2. Retrouver le compte.
  const { data: profile } = await asUser.from("profiles").select("id").eq("phone", phone).maybeSingle();
  if (!profile) return NextResponse.json({ error: "Aucun compte avec ce numéro." }, { status: 404, headers: noStore });

  // 3. Mot de passe provisoire (sans caractères ambigus).
  const alphabet = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const temp = Array.from({ length: 10 }, () => alphabet[randomInt(alphabet.length)]).join("");
  const admin = createClient(URL_, secret, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await admin.auth.admin.updateUserById(profile.id, { password: temp });
  if (error) return NextResponse.json({ error: "Réinitialisation impossible." }, { status: 500, headers: noStore });

  // 4. Journal et clôture de la demande.
  if (me.user) {
    await asUser.from("admin_logs").insert({ admin_id: me.user.id, action: "password_reset", target_table: "profiles", target_id: profile.id });
    if (requestId) {
      await asUser.from("password_requests")
        .update({ status: "done", handled_by: me.user.id, handled_at: new Date().toISOString() }).eq("id", requestId);
    }
  }
  return NextResponse.json({ password: temp }, { headers: noStore });
}
