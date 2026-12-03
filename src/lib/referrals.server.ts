import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { registerPlayer } from "./lumi-identity.server";
export const registerTelegramPlayer = registerPlayer;
export async function readReferralSummary(id: number, _coinPrice: number | null) {
  const { data, error, count } = await supabaseAdmin
    .from("lumi_players")
    .select("first_name,created_at,state", { count: "exact" })
    .eq("referrer_id", id)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw new Error("Could not load your invites.");
  // Only settled withdrawals qualify; no client-side flag can qualify a referral.
  const friends = (data ?? []).map((row) => ({
    name: row.first_name,
    joinedAt: row.created_at,
    qualified: false,
  }));
  return {
    userId: id,
    total: count ?? 0,
    qualified: 0,
    pending: count ?? 0,
    earnedCoins: 0,
    awaitingPriceUsd: 0,
    friends,
  };
}
