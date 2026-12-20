"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/Shell";
import ListingCard from "@/components/ListingCard";
import { getSupabase } from "@/lib/supabase";
import { useAccount } from "@/lib/useAccount";
import { LISTING_SELECT, type Listing } from "@/lib/listings";
import ChangePassword from "@/components/ChangePassword";
import MyInquiries from "@/components/MyInquiries";

export default function ComptePage() {
  const { loading, profile } = useAccount();
  const uid = profile?.id;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [favs, setFavs] = useState<Listing[] | null>(null);

  useEffect(() => {
    if (!uid) return;
    (async () => {
      const db = getSupabase();
      const { data: p } = await db.from("profiles").select("full_name,phone,email").eq("id", uid).maybeSingle();
      if (p) { setName(p.full_name ?? ""); setEmail(p.email ?? ""); setPhone(p.phone ?? ""); }
      const { data: f } = await db.from("favorites").select("listing_id").eq("user_id", uid).order("created_at", { ascending: false });
      const ids = (f ?? []).map((r) => r.listing_id as string);
      if (ids.length === 0) return setFavs([]);
      const { data } = await db.from("listings").select(LISTING_SELECT).in("id", ids).in("status", ["active", "reserved", "sold"]);
      setFavs((data ?? []) as unknown as Listing[]);
    })();
  }, [uid]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!uid) return;
    const { error } = await getSupabase().from("profiles")
      .update({ full_name: name.trim(), email: email.trim() || null }).eq("id", uid);
    setMsg(error ? "Enregistrement impossible : " + error.message : "Informations enregistrées.");
  }

  if (loading || !profile) return <><SiteHeader /><p className="p-6 text-center text-gray-500">Chargement…</p></>;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <h1 className="font-display text-2xl font-bold">Mon compte</h1>
        <Link href="/vendre" className="mt-3 inline-block text-sm font-semibold underline">Espace vendeur</Link>

        <form onSubmit={save} className="mt-5 space-y-3 rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="font-display text-lg font-bold">Mes informations</h2>
          <label className="block text-sm font-medium">Nom et prénom
            <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} className="input mt-1" />
          </label>
          <label className="block text-sm font-medium">E-mail (facultatif)
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="input mt-1" />
          </label>
          <p className="text-sm text-gray-600">Téléphone : {phone || "—"}</p>
          {msg && <p role="status" className="text-sm text-amber-900">{msg}</p>}
          <button type="submit" className="btn-gold">Enregistrer</button>
        </form>

        <ChangePassword />

        <MyInquiries />

        <h2 className="mt-8 font-display text-lg font-bold">Mes favoris</h2>
        {favs === null ? <p className="mt-3 text-sm text-gray-500">Chargement…</p>
          : favs.length === 0 ? <p className="mt-3 text-sm text-gray-600">Aucun favori pour le moment. Touchez le cœur d’une annonce pour l’ajouter.</p>
          : (
            <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {favs.map((l) => <ListingCard key={l.id} l={l} />)}
            </div>
          )}
      </main>
    </>
  );
}
