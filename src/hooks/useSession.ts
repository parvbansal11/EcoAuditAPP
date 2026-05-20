/**
 * Session mutations — start, end, attach evidence.
 *
 * Every mutation also writes an audit_log row. Keeping the audit
 * write *inside* the mutation (rather than as a DB trigger) lets us
 * include client-side context (location accuracy, device hints) that
 * a trigger can't see.
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { writeAudit } from "@/lib/audit";
import type {
  EventRow,
  EventSession,
  EvidenceBlob,
  Profile,
} from "@/types/database";
import type { LatLng } from "@/lib/geofence";

interface StartArgs {
  event: EventRow;
  profile: Profile;
  fix: { coords: LatLng; accuracy: number };
}

interface EndArgs {
  session: EventSession;
  profile: Profile;
  fix: { coords: LatLng; accuracy: number };
  status?: "completed" | "aborted";
  notes?: string;
}

interface AttachEvidenceArgs {
  session: EventSession;
  profile: Profile;
  blob: Omit<EvidenceBlob, "id" | "created_at" | "session_id" | "captured_by"> & {
    captured_by?: string;
  };
}

export function useStartSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ event, profile, fix }: StartArgs): Promise<EventSession> => {
      const { data, error } = await supabase
        .from("event_sessions")
        .insert({
          event_id: event.id,
          participant_id: profile.id,
          start_lat: fix.coords.lat,
          start_lng: fix.coords.lng,
          start_accuracy: fix.accuracy,
          status: "active",
        })
        .select("*")
        .single();
      if (error) throw error;
      const session = data as EventSession;

      await writeAudit({
        actor_id: profile.id,
        institution_id: profile.institution_id,
        entity_type: "event_session",
        entity_id: session.id,
        action: "session_started",
        metadata: {
          event_id: event.id,
          event_title: event.title,
          gps_accuracy: fix.accuracy,
        },
      });
      return session;
    },
    onSuccess: (_session, vars) => {
      void qc.invalidateQueries({ queryKey: ["active-session", vars.profile.id] });
    },
  });
}

export function useEndSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ session, profile, fix, status = "completed", notes }: EndArgs) => {
      const { data, error } = await supabase
        .from("event_sessions")
        .update({
          ended_at: new Date().toISOString(),
          end_lat: fix.coords.lat,
          end_lng: fix.coords.lng,
          end_accuracy: fix.accuracy,
          status,
          integrity_notes: notes ?? null,
        })
        .eq("id", session.id)
        .select("*")
        .single();
      if (error) throw error;

      await writeAudit({
        actor_id: profile.id,
        institution_id: profile.institution_id,
        entity_type: "event_session",
        entity_id: session.id,
        action: status === "aborted" ? "session_aborted" : "session_completed",
        metadata: { notes, gps_accuracy: fix.accuracy },
      });
      return data as EventSession;
    },
    onSuccess: (_s, vars) => {
      void qc.invalidateQueries({ queryKey: ["active-session", vars.profile.id] });
    },
  });
}

export function useAttachEvidence() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ session, profile, blob }: AttachEvidenceArgs) => {
      const { data, error } = await supabase
        .from("evidence_blobs")
        .insert({
          session_id: session.id,
          captured_by: profile.id,
          storage_path: blob.storage_path,
          mime_type: blob.mime_type,
          sha256: blob.sha256,
          lat: blob.lat,
          lng: blob.lng,
          accuracy: blob.accuracy,
          captured_at: blob.captured_at,
        })
        .select("*")
        .single();
      if (error) throw error;

      await writeAudit({
        actor_id: profile.id,
        institution_id: profile.institution_id,
        entity_type: "evidence_blob",
        entity_id: (data as EvidenceBlob).id,
        action: "evidence_added",
        metadata: {
          session_id: session.id,
          sha256: blob.sha256,
          mime_type: blob.mime_type,
        },
      });
      return data as EvidenceBlob;
    },
    onSuccess: (_b, vars) => {
      void qc.invalidateQueries({ queryKey: ["evidence", vars.session.id] });
    },
  });
}
