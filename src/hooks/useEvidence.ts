/**
 * Evidence list query — used on the active-session screen to render
 * a tally of captured proof items.
 */

import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { EvidenceBlob } from "@/types/database";

export function useEvidence(sessionId: string | undefined) {
  return useQuery({
    queryKey: ["evidence", sessionId],
    enabled: !!sessionId,
    queryFn: async (): Promise<EvidenceBlob[]> => {
      const { data, error } = await supabase
        .from("evidence_blobs")
        .select("*")
        .eq("session_id", sessionId!)
        .order("captured_at", { ascending: false });
      if (error) throw error;
      return (data as EvidenceBlob[]) ?? [];
    },
  });
}
