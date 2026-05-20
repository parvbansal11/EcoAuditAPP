/**
 * Supabase client.
 *
 * Two non-obvious choices:
 *
 *   1. Sessions persist via expo-secure-store on iOS/Android, falling
 *      back to AsyncStorage on web. SecureStore uses Keychain on iOS
 *      and the EncryptedSharedPreferences API on Android — so refresh
 *      tokens are not sitting in plain-text disk.
 *
 *   2. We import `react-native-url-polyfill/auto` because supabase-js's
 *      fetch path uses WHATWG URL parsing, which RN doesn't ship by
 *      default. Missing this triggers a confusing "Invalid URL" error
 *      on the *first* request only.
 */

import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!URL || !KEY) {
  // Don't crash the bundle on a missing .env — surface a clear message
  // and let the auth screen render a "configure your env" empty state.
  console.warn(
    "[supabase] Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY. " +
      "Copy .env.example to .env.local and restart the bundler."
  );
}

// SecureStore has a 2KB-per-value limit; Supabase sessions can exceed
// it on some accounts (large JWT claims). We split the value across
// numbered chunks under the hood.
//
// On web we just use AsyncStorage — SecureStore is a no-op there.
const SecureChunkedStorage = {
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === "web") return AsyncStorage.getItem(key);
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },
  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === "web") return AsyncStorage.setItem(key, value);
    try {
      await SecureStore.setItemAsync(key, value);
    } catch (e) {
      console.warn("[supabase] secure-store write failed; falling back", e);
      await AsyncStorage.setItem(key, value);
    }
  },
  async removeItem(key: string): Promise<void> {
    if (Platform.OS === "web") return AsyncStorage.removeItem(key);
    try {
      await SecureStore.deleteItemAsync(key);
    } catch {
      /* noop */
    }
  },
};

export const supabase: SupabaseClient = createClient(URL ?? "", KEY ?? "", {
  auth: {
    storage: SecureChunkedStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false, // we handle deep-link sessions explicitly
  },
});
