// Theme context: resolves the active Realm Skin (+ Table mode) to tokens and
// exposes the §7.2 reduced-motion rule: motion is OFF when the OS asks for
// reduced motion, when ambient motion is toggled off, or in Table mode.

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { themeFor, type SkinId, type ThemeTokens } from './theme';

interface ThemeContextValue {
  t: ThemeTokens;
  skin: SkinId;
  tableMode: boolean;
  /** ambient/entrance animations may play */
  motionEnabled: boolean;
  /** §7.2: physics/3D suppressed, instant results (Fast mode) */
  reducedMotion: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  t: themeFor('dungeon', false),
  skin: 'dungeon',
  tableMode: false,
  motionEnabled: true,
  reducedMotion: false,
});

export function ThemeProvider({
  skin,
  tableMode,
  ambientMotion,
  children,
}: {
  skin: SkinId;
  tableMode: boolean;
  ambientMotion: boolean;
  children: React.ReactNode;
}) {
  const [osReduced, setOsReduced] = useState(false);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => {
      if (mounted) setOsReduced(v);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setOsReduced);
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);

  const value = useMemo<ThemeContextValue>(() => {
    const reduced = osReduced || !ambientMotion || tableMode;
    return {
      t: themeFor(skin, tableMode),
      skin,
      tableMode,
      motionEnabled: !reduced,
      reducedMotion: reduced,
    };
  }, [skin, tableMode, ambientMotion, osReduced]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
