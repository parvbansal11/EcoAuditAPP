/**
 * Audit log — every meaningful business action passes through here.
 * The contents of this table are the BRSR / NIRF export source, so
 * we are intentionally chatty: better to have too many rows than to
 * discover a missing event during an audit.
 *
 * The wire format is small and JSON-friendly. `metadata` should hold
 * anything an auditor might want to inspect, but NOT PII beyond what
 * the user already implicitly consented to (their session location,
 * timestamps, evidence hashes).
 */

import { supabase } from "./supabase";

export type AuditAction =
  | "session_started"
  | "session_completed"
  | "session_aborted"
  | "evidence_added"
  | "geofence_violation"
  | "handshake_initiated"
  | "handshake_confirmed"
  | "manifest_created"
  | "manifest_handoff";

interface WriteArgs {
  actor_id: string;
  institution_id: string | null;
  entity_type: string;
  entity_id?: string | null;
  action: AuditAction;
  metadata?: Record<string, unknown>;
}

export async function writeAudit(args: WriteArgs): Promise<void> {
  const { error } = await supabase.from("audit_log").insert({
    actor_id: args.actor_id,
    institution_id: args.institution_id,
    entity_type: args.entity_type,
    entity_id: args.entity_id ?? null,
    action: args.action,
    metadata: args.metadata ?? null,
  });
  if (error) {
    // We swallow audit failures rather than blocking the foreground
    // action. A retry queue lives in `src/lib/auditQueue.ts` in
    // Phase 5 (offline hardening) — for now, log loud.
    console.warn("[audit] insert failed", { action: args.action, error });
  }
}
