/**
 * Event queries — TanStack Query wrappers around Supabase reads.
 *
 *   useEvents()         — events for the caller's institution (RLS-scoped)
 *   useEvent(id)        — single event with details
 *   useActiveSession()  — the caller's currently-running session, if any
 *
 * Mutations live in `src/hooks/useSession.ts`.
 */

import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { EventRow, EventSession } from "@/types/database";

export function useEvents() {
  return useQuery({
    queryKey: ["events"],
    queryFn: async (): Promise<EventRow[]> => {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("status", "published")
        .order("start_at", { ascending: true });
      if (error) throw error;
      return (data as EventRow[]) ?? [];
    },
  });
}

export function useEvent(id: string | undefined) {
  return useQuery({
    queryKey: ["event", id],
    enabled: !!id,
    queryFn: async (): Promise<EventRow | null> => {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("id", id!)
        .maybeSingle();
      if (error) throw error;
      return (data as EventRow) ?? null;
    },
  });
}

export function useActiveSession(userId: string | undefined) {
  return useQuery({
    queryKey: ["active-session", userId],
    enabled: !!userId,
    queryFn: async (): Promise<EventSession | null> => {
      const { data, error } = await supabase
        .from("event_sessions")
        .select("*")
        .eq("participant_id", userId!)
        .eq("status", "active")
        .maybeSingle();
      if (error) throw error;
      return (data as EventSession) ?? null;
    },
  });
}
