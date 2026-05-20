/**
 * Database row types — manually mirrored from supabase/migrations/0001_init.sql.
 *
 * For a real project, replace this with codegen:
 *   `supabase gen types typescript --linked > src/types/database.ts`
 * Then delete this hand-written version.
 *
 * Keeping it hand-written for Phase 0 so the app compiles offline
 * without the CLI being configured.
 */

export type UserRole =
  | "student"
  | "coordinator"
  | "auditor"
  | "hostel_staff"
  | "transporter"
  | "recycler";

export type EventStatus = "draft" | "published" | "closed";
export type SessionStatus = "active" | "completed" | "aborted";
export type HandshakeStatus = "pending" | "confirmed" | "expired";
export type ManifestState = "staged" | "in_transit" | "delivered" | "reconciled";

export interface GeoPolygon {
  type: "Polygon";
  coordinates: [number, number][][]; // [ [[lng, lat], ...] ]
}

export interface Institution {
  id: string;
  name: string;
  short_name: string;
  geofence: GeoPolygon | null;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  institution_id: string | null;
  role: UserRole;
  full_name: string | null;
  verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface EventRow {
  id: string;
  institution_id: string;
  title: string;
  kind: string;
  description: string | null;
  start_at: string;
  end_at: string;
  geofence: GeoPolygon | null;
  created_by: string | null;
  status: EventStatus;
  created_at: string;
  updated_at: string;
}

export interface EventSession {
  id: string;
  event_id: string;
  participant_id: string;
  started_at: string;
  ended_at: string | null;
  start_lat: number | null;
  start_lng: number | null;
  start_accuracy: number | null;
  end_lat: number | null;
  end_lng: number | null;
  end_accuracy: number | null;
  status: SessionStatus;
  integrity_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface EvidenceBlob {
  id: string;
  session_id: string | null;
  storage_path: string;
  mime_type: string;
  sha256: string;
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
  captured_at: string;
  captured_by: string;
  created_at: string;
}

export interface AuditEntry {
  id: number;
  actor_id: string | null;
  institution_id: string | null;
  entity_type: string;
  entity_id: string | null;
  action: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
}
