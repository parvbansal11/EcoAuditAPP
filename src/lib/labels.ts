/**
 * Human labels for enum-y values that flow from the database back
 * into the UI. Single source of truth so the marketing site, the
 * app, and the audit export all speak the same language.
 */

import type { AuditEntry } from "@/types/database";

export function auditActionLabel(action: string): string {
  switch (action) {
    case "session_started":     return "Session started";
    case "session_completed":   return "Session completed";
    case "session_aborted":     return "Session aborted";
    case "evidence_added":      return "Evidence captured";
    case "geofence_violation":  return "Left geofence";
    case "handshake_initiated": return "Verification initiated";
    case "handshake_confirmed": return "Verification confirmed";
    case "manifest_created":    return "Waste manifest created";
    case "manifest_handoff":    return "Waste handed off";
    default: return action;
  }
}

export function auditEntityLabel(row: Pick<AuditEntry, "entity_type">): string {
  switch (row.entity_type) {
    case "event_session": return "Event session";
    case "evidence_blob": return "Evidence";
    case "qr_handshake":  return "Verification";
    case "waste_manifest":return "Waste manifest";
    case "waste_handoff": return "Waste handoff";
    default: return row.entity_type;
  }
}
