/**
 * Sign-in screen. Magic-link email — Supabase sends a 6-digit OTP
 * which the user pastes into the verify screen. Choosing OTP over
 * email-link because deep-link auth back into Expo Go is fragile.
 *
 * Layout deliberately spare — Notion-style calm, EcoAudit serif
 * heading, no decorative imagery. The logo lockup is the only mark.
 */

import { useState } from "react";
import { useRouter } from "expo-router";
import { View, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";

import Screen from "@/ui/Screen";
import { Display, Body, Eyebrow } from "@/ui/Text";
import { Stack } from "@/ui/Stack";
import Field from "@/ui/Field";
import Button from "@/ui/Button";
import Logo from "@/ui/Logo";
import Divider from "@/ui/Divider";
import { useAuthStore } from "@/hooks/useAuth";
import { color, space } from "@/theme/tokens";

export default function SignIn() {
  const router = useRouter();
  const signInWithMagicLink = useAuthStore((s) => s.signInWithMagicLink);
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async () => {
    setError(null);
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError("Use a valid email address.");
      return;
    }
    setSending(true);
    const res = await signInWithMagicLink(trimmed);
    setSending(false);
    if (!res.ok) {
      setError(res.error ?? "Couldn't send the code. Try again.");
      return;
    }
    router.push({ pathname: "/(auth)/verify", params: { email: trimmed } });
  };

  return (
    <Screen scroll={false}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.kav}
      >
        <View style={styles.top}>
          <Logo size={28} />
        </View>

        <Stack gap="2xl" style={styles.body}>
          <Stack gap="md">
            <Eyebrow>Audit-grade evidence</Eyebrow>
            <Display>Sign in to <Display tone="accent" style={{ fontStyle: "italic" }}>EcoAudit</Display></Display>
            <Body tone="secondary">
              We&rsquo;ll email you a single-use code. No password, no link to chase.
            </Body>
          </Stack>

          <Field
            label="Work Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@institution.edu"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            error={error ?? undefined}
          />

          <Button label="Email me a code" onPress={onSubmit} loading={sending} block />
        </Stack>

        <View style={styles.foot}>
          <Divider />
          <Body tone="tertiary" align="center" style={{ marginTop: space.lg }}>
            By signing in you agree to EcoAudit&rsquo;s acceptable-use policy.
          </Body>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  kav: { flex: 1 },
  top: { paddingTop: space.lg },
  body: { flex: 1, justifyContent: "center" },
  foot: { paddingBottom: space.xl },
});

// suppress unused warning for color import — it's used via tokens elsewhere
void color;
