/**
 * Authed tab layout. Five tabs — one per pillar plus Home.
 *
 * Notion-style discipline:
 *   • No tinted backgrounds, no badges, no animation flourishes.
 *   • Tab labels are dense uppercase micro-type (carried over from
 *     the marketing site's section eyebrows).
 *   • The active state is a single 1px green underline + green ink.
 */

import { Tabs } from "expo-router";
import {
  CaptureIcon,
  HomeIcon,
  LogIcon,
  VerifyIcon,
  WasteIcon,
} from "@/ui/Icons";
import { color, font } from "@/theme/tokens";

export default function AppLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: color.surface,
          borderTopWidth: 1,
          borderTopColor: color.border.strong,
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontFamily: font.sansMedium,
          fontSize: 10,
          letterSpacing: 1.4,
          textTransform: "uppercase",
          marginTop: 2,
        },
        tabBarActiveTintColor: color.green[500],
        tabBarInactiveTintColor: color.ink.tertiary,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color: c }: { color: string }) => <HomeIcon color={c} />,
        }}
      />
      <Tabs.Screen
        name="capture"
        options={{
          title: "Capture",
          tabBarIcon: ({ color: c }: { color: string }) => <CaptureIcon color={c} />,
        }}
      />
      <Tabs.Screen
        name="verify"
        options={{
          title: "Verify",
          tabBarIcon: ({ color: c }: { color: string }) => <VerifyIcon color={c} />,
        }}
      />
      <Tabs.Screen
        name="waste"
        options={{
          title: "Waste",
          tabBarIcon: ({ color: c }: { color: string }) => <WasteIcon color={c} />,
        }}
      />
      <Tabs.Screen
        name="log"
        options={{
          title: "Log",
          tabBarIcon: ({ color: c }: { color: string }) => <LogIcon color={c} />,
        }}
      />
    </Tabs>
  );
}
