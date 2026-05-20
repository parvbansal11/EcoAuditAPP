/**
 * Geofence check — point-in-polygon on a GeoJSON polygon.
 *
 * We do this client-side for Phase 0 to keep Supabase extension-free
 * (no PostGIS). When we add PostGIS, the same shape moves into a SQL
 * function (`st_contains`) and this helper becomes a fallback for
 * offline checks.
 *
 * Algorithm: ray-casting. Sufficient for campus-scale polygons; for
 * large multi-polygons swap to turf.js's `booleanPointInPolygon`.
 */

import type { GeoPolygon } from "@/types/database";

export interface LatLng {
  lat: number;
  lng: number;
}

export function pointInPolygon(point: LatLng, polygon: GeoPolygon | null): boolean {
  if (!polygon) return true; // no fence configured == permissive
  const rings = polygon.coordinates;
  if (!rings || rings.length === 0) return true;

  const ring = rings[0]!; // outer ring; ignore holes for now
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i]!;
    const b = ring[j]!;
    const xi = a[0], yi = a[1];
    const xj = b[0], yj = b[1];
    const intersect =
      yi > point.lat !== yj > point.lat &&
      point.lng < ((xj - xi) * (point.lat - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Approximate distance in meters between two lat/lng points.
 * Used for showing "you are 120m from the event geofence" hints.
 * Haversine formula; accurate to ~0.3% over campus distances.
 */
export function distanceMeters(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
