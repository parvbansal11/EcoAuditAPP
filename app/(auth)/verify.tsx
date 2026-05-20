/**
 * Verify screen. Takes the email from the sign-in screen and asks
 * for the 6-digit OTP. On success the auth state listener catches
 * the new session and the root layout routes us into (app).
 */

import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { View, StyleSheet } from "react-native";

import Screen from "@/ui/Screen";
import { Display, Body, Eyebrow } from "@/ui/Text";
import { Stack } from "@/ui/Stack";
import Field from "@/ui/Field";
import Button from "@/ui/Button";
import { useAuthStore } from "@/hooks/useAuth";
import { space } from "@/theme/tokens";

export default function Verify() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const email = params.email ?? "";
  const verifyOtp = useAuthStore((s) => s.verifyOtp);
  const signInWithMagicLink = useAuthStore((s) => s.signInWithMagicLink);

  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async () => {
    setError(null);
    if (!/^\d{6}$/.test(code.trim())) {
      setError("Enter the 6-digit code from your email.");
      return;
    }
    setBusy(true);
    const res = await verifyOtp(email, code.trim());
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? "That code didn't work. Try again.");
      return;
    }
    // Auth listener will route us; this is belt-and-braces.
    router.replace("/(app)");
  };

  const resend = async () => {
    await signInWithMagicLink(email);
  };

  return (
    <Screen scroll={false}>
      <View style={styles.body}>
        <Stack gap="2xl">
          <Stack gap="md">
            <Eyebrow>Step 2 of 2</Eyebrow>
            <Display>Verify your email.</Display>
            <Body tone="secondary">
              We sent a 6-digit code to{" "}
              <Body style={{ fontWeight: "600" }}>{email}</Body>. Paste it below.
            </Body>
          </Stack>

          <Field
            label="6-digit code"
            value={code}
            onChangeText={setCode}
            placeholder="000000"
            keyboardType="number-pad"
            autoComplete="one-time-code"
            maxLength={6}
            error={error ?? undefined}
          />

          <Button label="Continue" onPress={onSubmit} loading={busy} block />
          <Button label="Resend the code" variant="text" onPress={resend} />
          <Button
            label="Use a different email"
            variant="text"
            onPress={() => router.replace("/(auth)/sign-in")}
          />
        </Stack>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, justifyContent: "center", paddingBottom: space["4xl"] },
});
