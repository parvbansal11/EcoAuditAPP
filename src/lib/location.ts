/**
 * Location helpers wrapped around expo-location. Centralized so we
 * can keep permission-handling logic in one place and add fallbacks
 * (cached last-known position, simulated location for emulators)
 * without sprinkling try/catches across screens.
 */

import * as Location from "expo-location";
import type { LatLng } from "./geofence";

export interface FixResult {
  ok: true;
  coords: LatLng;
  accuracy: number;
  takenAt: number;
}
export interface FixError {
  ok: false;
  reason:
    | "permission-denied"
    | "services-disabled"
    | "timeout"
    | "unknown";
}

export async function requestPermissions(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === "granted";
}

export async function getFix(): Promise<FixResult | FixError> {
  const fg = await Location.getForegroundPermissionsAsync();
  if (fg.status !== "granted") {
    const req = await Location.requestForegroundPermissionsAsync();
    if (req.status !== "granted") return { ok: false, reason: "permission-denied" };
  }
  const services = await Location.hasServicesEnabledAsync();
  if (!services) return { ok: false, reason: "services-disabled" };
  try {
    const pos = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
      mayShowUserSettingsDialog: true,
    });
    return {
      ok: true,
      coords: { lat: pos.coords.latitude, lng: pos.coords.longitude },
      accuracy: pos.coords.accuracy ?? 9999,
      takenAt: pos.timestamp,
    };
  } catch (e) {
    console.warn("[location] getCurrentPosition failed", e);
    return { ok: false, reason: "timeout" };
  }
}
