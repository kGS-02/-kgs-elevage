import { getSupabase } from "@/lib/supabase";

// Journal des actions administratives (table admin_logs, lisible par les admins seulement).
export async function logAdmin(uid: string, action: string, table: string, id: string, details: Record<string, unknown> = {}) {
  await getSupabase().from("admin_logs").insert({ admin_id: uid, action, target_table: table, target_id: id, details });
}
