/**
 * Root layout. Three jobs:
 *   1. Wait for fonts to load (otherwise the type ramp is wrong on first paint).
 *   2. Bootstrap auth state from secure storage.
 *   3. Route the user into (auth) vs (app) based on session presence.
 *
 * Everything else lives in nested layouts. Keep this file boring.
 */

import { useEffect } from "react";
import { Stack, useRouter, useSegments } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { ActivityIndicator, View } from "react-native";

import QueryProvider from "@/providers/QueryProvider";
import { useAppFonts } from "@/theme/fonts";
import { useAuthBootstrap, useAuthStore } from "@/hooks/useAuth";
import { color } from "@/theme/tokens";

export default function RootLayout() {
  const [fontsLoaded] = useAppFonts();
  useAuthBootstrap();
  const status = useAuthStore((s) => s.status);

  // Route the user to (auth) or (app) based on session presence.
  // If they're authed but missing an institution, force them through
  // the one-time setup screen before anything else.
  const router = useRouter();
  const segments = useSegments();
  const profile = useAuthStore((s) => s.profile);
  useEffect(() => {
    if (status === "loading") return;
    const inAuthGroup = segments[0] === "(auth)";
    if (status === "unauthed") {
      if (!inAuthGroup) router.replace("/(auth)/sign-in");
      return;
    }
    if (status === "authed" && inAuthGroup) {
      router.replace("/(app)");
      return;
    }
    if (status === "authed" && profile && !profile.institution_id && segments[1] !== "setup-institution") {
      router.replace("/(app)/setup-institution");
    }
  }, [status, segments, router, profile?.institution_id]);

  if (!fontsLoaded || status === "loading") {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: color.bg }}>
        <ActivityIndicator color={color.green[500]} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryProvider>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }} />
        </QueryProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
