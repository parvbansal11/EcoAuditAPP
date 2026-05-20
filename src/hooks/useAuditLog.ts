/**
 * Audit log feed — institution-wide stream of actions, in reverse
 * chronological order. Auditor role gets the full feed; everyone
 * else sees only their own actions (enforced server-side by RLS;
 * the query here is identical for all roles).
 */

import { useInfiniteQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { AuditEntry } from "@/types/database";

const PAGE_SIZE = 30;

export function useAuditLog() {
  return useInfiniteQuery<AuditEntry[], Error, { pages: AuditEntry[][]; pageParams: number[] }, readonly ["audit-log"], number>({
    queryKey: ["audit-log"] as const,
    initialPageParam: 0,
    getNextPageParam: (last, all) =>
      last.length < PAGE_SIZE ? undefined : all.length * PAGE_SIZE,
    queryFn: async ({ pageParam }): Promise<AuditEntry[]> => {
      const from = pageParam;
      const to = from + PAGE_SIZE - 1;
      const { data, error } = await supabase
        .from("audit_log")
        .select("*")
        .order("created_at", { ascending: false })
        .range(from, to);
      if (error) throw error;
      return (data as AuditEntry[]) ?? [];
    },
  });
}
