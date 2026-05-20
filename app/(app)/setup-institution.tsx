/**
 * First-run institution setup.
 *
 * New users sign up with `institution_id = null`, which means RLS
 * filters every read down to zero rows. This screen catches that
 * state, lets the user pick their institution, and unblocks the app.
 *
 * If we already had `current_institution_id()` returning null we
 * could route here automatically — but the dashboard handles that
 * redirect for now.
 */

import { useState } from "react";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Alert, StyleSheet, View } from "react-native";

import Screen from "@/ui/Screen";
import { Display, H2, Body, Eyebrow } from "@/ui/Text";
import { Stack } from "@/ui/Stack";
import Card from "@/ui/Card";
import Button from "@/ui/Button";
import { ChevronRightIcon } from "@/ui/Icons";

import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/hooks/useAuth";
import { color, space } from "@/theme/tokens";
import type { Institution } from "@/types/database";

export default function SetupInstitution() {
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);
  const reloadProfile = useAuthStore((s) => s.reloadProfile);
  const [picking, setPicking] = useState<string | null>(null);

  const { data: institutions, isLoading } = useQuery({
    queryKey: ["institutions"],
    queryFn: async (): Promise<Institution[]> => {
      const { data, error } = await supabase.from("institutions").select("*").order("name");
      if (error) throw error;
      return (data as Institution[]) ?? [];
    },
  });

  const pick = async (inst: Institution) => {
    if (!profile) return;
    setPicking(inst.id);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ institution_id: inst.id })
        .eq("id", profile.id);
      if (error) throw error;
      await reloadProfile();
      router.replace("/(app)");
    } catch (e) {
      Alert.alert("Couldn't link your account", e instanceof Error ? e.message : "Unknown error");
    } finally {
      setPicking(null);
    }
  };

  return (
    <Screen>
      <Stack gap="3xl">
        <Stack gap="md">
          <Eyebrow>One last step</Eyebrow>
          <Display>Which institution do you belong to?</Display>
          <Body tone="secondary">
            Events, evidence, and audit trails are scoped to your institution.
            You can change this later in settings.
          </Body>
        </Stack>

        {isLoading ? (
          <Body tone="tertiary">Loading institutions…</Body>
        ) : (
          <View style={styles.list}>
            {(institutions ?? []).map((inst) => (
              <Card key={inst.id} onPress={() => pick(inst)} padding="lg">
                <View style={styles.row}>
                  <Stack gap="xs" style={{ flex: 1 }}>
                    <Eyebrow tone="tertiary">{inst.short_name}</Eyebrow>
                    <H2>{inst.name}</H2>
                  </Stack>
                  {picking === inst.id ? (
                    <Body tone="tertiary">Linking…</Body>
                  ) : (
                    <ChevronRightIcon color={color.ink.tertiary} size={18} />
                  )}
                </View>
              </Card>
            ))}
          </View>
        )}

        <Button label="Sign out" variant="text" onPress={() => useAuthStore.getState().signOut()} />
      </Stack>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.md },
  row: { flexDirection: "row", alignItems: "center", gap: space.lg },
});
