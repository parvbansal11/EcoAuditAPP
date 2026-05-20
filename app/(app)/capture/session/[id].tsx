/**
 * Active session screen.
 *
 * What this screen owns end-to-end:
 *   • Live elapsed timer
 *   • "Capture evidence" → opens camera, hashes the file, uploads
 *     to Supabase Storage, inserts evidence_blobs row + audit row
 *   • "Stop session" → re-fetches GPS, writes end_lat/lng + status
 *
 * The image upload path:
 *   pick      → expo-image-picker (returns local file URI)
 *   hash      → SHA-256 of the file
 *   storage   → upload to bucket "evidence" at path
 *               `<session_id>/<sha256>.<ext>`
 *   db        → insert evidence_blobs with the storage path + hash
 *   audit     → insert audit_log
 */

import { useEffect, useMemo, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Alert, Image, StyleSheet, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";

import Screen from "@/ui/Screen";
import { Display, H2, Body, BodySm, Eyebrow } from "@/ui/Text";
import { Stack, Row } from "@/ui/Stack";
import Button from "@/ui/Button";
import Card from "@/ui/Card";
import Pill from "@/ui/Pill";
import Empty from "@/ui/Empty";
import Divider from "@/ui/Divider";

import { useAuthStore } from "@/hooks/useAuth";
import { useEvidence } from "@/hooks/useEvidence";
import { useAttachEvidence, useEndSession } from "@/hooks/useSession";
import { supabase } from "@/lib/supabase";
import { sha256File } from "@/lib/hash";
import { getFix } from "@/lib/location";
import { color, space } from "@/theme/tokens";
import type { EventSession } from "@/types/database";

function fmtElapsed(start: string): string {
  const ms = Date.now() - new Date(start).getTime();
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => n.toString().padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export default function ActiveSession() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const profile = useAuthStore((s) => s.profile);

  const [session, setSession] = useState<EventSession | null>(null);
  const [tick, setTick] = useState(0);
  const [busy, setBusy] = useState(false);

  const { data: evidence } = useEvidence(id);
  const attach = useAttachEvidence();
  const end = useEndSession();

  // Load the session row directly (active-session hook can lag).
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!id) return;
      const { data } = await supabase.from("event_sessions").select("*").eq("id", id).maybeSingle();
      if (mounted) setSession((data as EventSession) ?? null);
    })();
    return () => {
      mounted = false;
    };
  }, [id]);

  // Live timer.
  useEffect(() => {
    if (!session || session.status !== "active") return;
    const t = setInterval(() => setTick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, [session?.id, session?.status]);

  const elapsed = useMemo(() => (session ? fmtElapsed(session.started_at) : "—"), [session, tick]);

  const captureEvidence = async () => {
    if (!session || !profile) return;
    setBusy(true);
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert("Camera permission required", "Enable camera access in Settings to attach evidence.");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.85,
        exif: true,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];

      const fix = await getFix();
      const hash = await sha256File(asset.uri);
      const ext = (asset.uri.split(".").pop() ?? "jpg").toLowerCase();
      const path = `${session.id}/${hash}.${ext}`;

      // Read as base64 + ArrayBuffer for Supabase Storage upload.
      const base64 = await FileSystem.readAsStringAsync(asset.uri, { encoding: FileSystem.EncodingType.Base64 });
      const arrayBuffer = base64ToArrayBuffer(base64);

      const { error: upErr } = await supabase.storage
        .from("evidence")
        .upload(path, arrayBuffer, { contentType: asset.mimeType ?? "image/jpeg", upsert: false });
      if (upErr && !upErr.message.includes("Duplicate")) throw upErr;

      await attach.mutateAsync({
        session,
        profile,
        blob: {
          storage_path: path,
          mime_type: asset.mimeType ?? "image/jpeg",
          sha256: hash,
          lat: fix.ok ? fix.coords.lat : null,
          lng: fix.ok ? fix.coords.lng : null,
          accuracy: fix.ok ? fix.accuracy : null,
          captured_at: new Date().toISOString(),
        },
      });
    } catch (e) {
      Alert.alert("Couldn't attach evidence", e instanceof Error ? e.message : "Unknown error");
    } finally {
      setBusy(false);
    }
  };

  const stopSession = async (status: "completed" | "aborted") => {
    if (!session || !profile) return;
    setBusy(true);
    try {
      const fix = await getFix();
      const fallback = { coords: { lat: 0, lng: 0 }, accuracy: 9999 };
      await end.mutateAsync({
        session,
        profile,
        fix: fix.ok ? { coords: fix.coords, accuracy: fix.accuracy } : fallback,
        status,
      });
      router.replace("/(app)");
    } catch (e) {
      Alert.alert("Couldn't stop session", e instanceof Error ? e.message : "Unknown error");
    } finally {
      setBusy(false);
    }
  };

  if (!session) {
    return (
      <Screen>
        <Body tone="tertiary">Loading session…</Body>
      </Screen>
    );
  }

  const isActive = session.status === "active";

  return (
    <Screen>
      <Stack gap="3xl">
        <Stack gap="sm">
          <Button label="‹ Back" variant="text" onPress={() => router.back()} />
          <Eyebrow tone={isActive ? "gold" : "tertiary"}>{isActive ? "Session in progress" : "Session closed"}</Eyebrow>
          <Display>{elapsed}</Display>
          <Row gap="sm">
            <Pill label={isActive ? "Active" : session.status === "completed" ? "Completed" : "Aborted"} tone={isActive ? "verifiable" : "neutral"} />
            <BodySm tone="tertiary">
              Started {new Date(session.started_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </BodySm>
          </Row>
        </Stack>

        <Card padding="lg">
          <Stack gap="md">
            <Eyebrow>Evidence captured</Eyebrow>
            {(evidence ?? []).length === 0 ? (
              <Empty
                message="No evidence yet. Capture a photo to bind it to this session."
                actionLabel={isActive ? "Capture now" : undefined}
                onAction={isActive ? captureEvidence : undefined}
              />
            ) : (
              <View style={styles.grid}>
                {evidence!.map((e) => (
                  <View key={e.id} style={styles.tile}>
                    <View style={styles.tileImg}>
                      <EvidenceImage path={e.storage_path} />
                    </View>
                    <BodySm tone="tertiary" numberOfLines={1}>
                      {new Date(e.captured_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </BodySm>
                    <BodySm tone="quaternary" numberOfLines={1}>
                      ±{e.accuracy ? Math.round(e.accuracy) : "?"}m · {e.sha256.slice(0, 6)}…
                    </BodySm>
                  </View>
                ))}
              </View>
            )}
          </Stack>
        </Card>

        {isActive && (
          <Stack gap="md">
            <Button label="Capture evidence" onPress={captureEvidence} loading={busy} block />
            <Divider />
            <Row gap="md">
              <Button label="Stop session" onPress={() => stopSession("completed")} variant="ghost" style={{ flex: 1 }} />
              <Button label="Abort" onPress={() => stopSession("aborted")} variant="danger" style={{ flex: 1 }} />
            </Row>
          </Stack>
        )}
      </Stack>
    </Screen>
  );
}

/**
 * Renders an evidence thumbnail by requesting a short-lived signed
 * URL from Storage. The bucket is private, so we never embed
 * unsigned URLs. Cached per-mount to avoid extra round-trips.
 */
function EvidenceImage({ path }: { path: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data } = await supabase.storage.from("evidence").createSignedUrl(path, 60 * 10);
      if (mounted) setUrl(data?.signedUrl ?? null);
    })();
    return () => {
      mounted = false;
    };
  }, [path]);
  if (!url) return <View style={[styles.imgFallback]} />;
  return <Image source={{ uri: url }} style={styles.img} />;
}

/** Tiny helper for the Storage upload. RN's atob is gated behind polyfills. */
function base64ToArrayBuffer(b64: string): ArrayBuffer {
  // Use globalThis.atob if RN runtime provides it; otherwise minimal decode.
  const binary = (globalThis as { atob?: (s: string) => string }).atob?.(b64) ?? polyfillAtob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

function polyfillAtob(b64: string): string {
  // Minimal base64 decode for Hermes (which has atob since RN 0.74 anyway).
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let str = "";
  let buffer = 0;
  let bits = 0;
  for (const c of b64.replace(/=+$/, "")) {
    const i = chars.indexOf(c);
    if (i < 0) continue;
    buffer = (buffer << 6) | i;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      str += String.fromCharCode((buffer >> bits) & 0xff);
    }
  }
  return str;
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: space.md,
  },
  tile: { width: "30%", gap: space.xs },
  tileImg: {
    width: "100%",
    aspectRatio: 1,
    borderWidth: 1,
    borderColor: color.border.strong,
    backgroundColor: color.surfaceAlt,
    overflow: "hidden",
  },
  img: { width: "100%", height: "100%" },
  imgFallback: { width: "100%", height: "100%", backgroundColor: color.surfaceAlt },
});
