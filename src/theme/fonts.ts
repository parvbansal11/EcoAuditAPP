/**
 * Font loading via @expo-google-fonts. The font binaries are bundled
 * at build time, so the first launch works offline. The hook returns
 * a boolean — until it's true, hold the splash up in the root layout.
 *
 * If you want to switch to local .ttf files later, replace the
 * imports below with `useFonts` from 'expo-font' and direct asset
 * requires.
 */

import {
  useFonts as usePlayfair,
  PlayfairDisplay_400Regular,
  PlayfairDisplay_700Bold,
  PlayfairDisplay_900Black,
} from "@expo-google-fonts/playfair-display";
import {
  IBMPlexSans_300Light,
  IBMPlexSans_400Regular,
  IBMPlexSans_500Medium,
  IBMPlexSans_600SemiBold,
} from "@expo-google-fonts/ibm-plex-sans";

export function useAppFonts() {
  return usePlayfair({
    PlayfairDisplay_400Regular,
    PlayfairDisplay_700Bold,
    PlayfairDisplay_900Black,
    IBMPlexSans_300Light,
    IBMPlexSans_400Regular,
    IBMPlexSans_500Medium,
    IBMPlexSans_600SemiBold,
  });
}
