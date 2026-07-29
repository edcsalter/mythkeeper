// Fast-mode compact roll overlay — design spec §7.3 / dice-integration.jsx
// CompactRollOverlay (90–180). The physics arena is replaced by cycling die
// silhouettes (~700 ms) unless RollHost injects a 3D arena panel; reduced
// motion resolves instantly (§7.2). Rerolls carry a fresh generation so a
// stale cycle never lands.

import * as Haptics from 'expo-haptics';
import React, { ReactNode, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { CyclingDie } from '@/dice/DieShape';
import {
  formatFormula,
  formatMod,
  nextGeneration,
  rollPool,
  type RollOutcome,
  type RollRequest,
} from '@/dice/core';
import { motion } from '@/theme/motion';
import { radii, spacing } from '@/theme/theme';
import { useTheme } from '@/theme/ThemeProvider';
import { body, fonts, label, numeral, typeScale } from '@/theme/typography';
import { Chip } from '@/ui/Chip';
import { MkButton } from '@/ui/MkButton';
import { Scrim } from '@/ui/Scrim';

/** fast-mode cycling window before the dice lock (§7.3) */
const CYCLE_MS = 700;

interface RollState {
  gen: number;
  outcome: RollOutcome | null;
}

export function CompactRollOverlay({
  request,
  onDone,
  onClose,
  arena,
}: {
  request: RollRequest;
  onDone: (o: RollOutcome) => void;
  onClose: () => void;
  /** 3D arena panel injected by RollHost when the dice-tray engine is registered */
  arena?: (args: { generation: number; onSettle: (o: RollOutcome) => void }) => ReactNode;
}) {
  const { t, motionEnabled, reducedMotion } = useTheme();
  const instant = reducedMotion && !arena;

  const [st, setSt] = useState<RollState>(() => ({
    gen: nextGeneration(),
    outcome: instant ? rollPool(request.dice, request.mod) : null,
  }));
  const outcome = st.outcome;

  // fast path: pre-roll, reveal when the cycle window closes (generation-guarded)
  useEffect(() => {
    if (arena || outcome) return;
    const gen = st.gen;
    const settled = rollPool(request.dice, request.mod);
    const id = setTimeout(() => {
      setSt((s) => (s.gen === gen && !s.outcome ? { gen, outcome: settled } : s));
    }, CYCLE_MS);
    return () => clearTimeout(id);
  }, [arena, outcome, st.gen, request]);

  // §8 haptics: cast → medium impact; settle → success on crit, light otherwise
  useEffect(() => {
    if (!instant) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  }, [st.gen, instant]);
  useEffect(() => {
    if (!outcome) return;
    const fb = outcome.crit
      ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    fb.catch(() => {});
  }, [outcome]);

  const settle = (gen: number) => (o: RollOutcome) =>
    setSt((s) => (s.gen === gen && !s.outcome ? { gen, outcome: o } : s));

  // rerolling mid-roll is allowed — the new generation cancels the pending one
  const reroll = () =>
    setSt({
      gen: nextGeneration(),
      outcome: instant ? rollPool(request.dice, request.mod) : null,
    });

  const pop = useSharedValue(motionEnabled ? 0 : 1);
  useEffect(() => {
    if (motionEnabled) {
      pop.value = withTiming(1, {
        duration: motion.popIn.duration,
        easing: Easing.bezier(...motion.popIn.easing),
      });
    }
  }, [motionEnabled, pop]);
  const popStyle = useAnimatedStyle(() => ({
    opacity: pop.value,
    transform: [{ scale: motion.popIn.fromScale + (1 - motion.popIn.fromScale) * pop.value }],
  }));

  const dieSize = request.dice.length > 1 ? 96 : 124;
  const tone = outcome?.crit ? t.accent2 : outcome?.fumble ? t.danger : t.accent;
  const breakdown = outcome
    ? outcome.rolls.join(' + ') + (request.mod !== 0 ? ` ${formatMod(request.mod)}` : '')
    : '';

  return (
    <Scrim darker onClose={onClose}>
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          paddingBottom: 34,
          pointerEvents: 'box-none',
        }}
      >
        <Animated.View style={[{ alignItems: 'center' }, popStyle]}>
          {/* header */}
          <View style={{ alignItems: 'center', gap: 6 }}>
            {request.system ? <Chip label={request.system} /> : null}
            <Text style={label('lg', t.chromeText)}>{request.name}</Text>
            {request.sub ? <Text style={label('sm', t.chromeDim)}>{request.sub}</Text> : null}
            <Text style={numeral('md', t.accent)}>
              {formatFormula(request.dice, request.mod)}
            </Text>
          </View>

          {/* dice: injected 3D arena, or the cycling-silhouette fast row */}
          {arena ? (
            <View
              key={st.gen}
              style={{
                width: 318,
                height: 196,
                marginTop: 18,
                borderRadius: radii.basin,
                overflow: 'hidden',
                backgroundColor: t.bg1,
                borderWidth: 2,
                borderColor: t.stoneEdge,
              }}
            >
              {arena({ generation: st.gen, onSettle: settle(st.gen) })}
            </View>
          ) : (
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                justifyContent: 'center',
                alignItems: 'flex-start',
                gap: spacing.s5,
                marginTop: spacing.s6,
              }}
            >
              {request.dice.map((sides, i) => (
                <CyclingDie
                  key={`${st.gen}:${i}`}
                  sides={sides}
                  active={!outcome}
                  value={outcome ? (outcome.rolls[i] ?? null) : null}
                  size={dieSize}
                />
              ))}
            </View>
          )}

          {/* total block */}
          <View style={{ marginTop: spacing.s5, minHeight: 64, alignItems: 'center' }}>
            {outcome ? (
              <>
                <Text
                  style={[body(typeScale.cap, t.chromeFaint), { fontVariant: ['tabular-nums'] }]}
                >
                  {breakdown}
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.numeral,
                    fontSize: 44,
                    lineHeight: 46,
                    fontVariant: ['tabular-nums'],
                    color: tone,
                    textShadowColor: outcome.crit || outcome.fumble ? tone : t.runeGlow,
                    textShadowOffset: { width: 0, height: 0 },
                    textShadowRadius: 20,
                  }}
                >
                  {outcome.total}
                </Text>
                <Text
                  style={[
                    label('lg', outcome.crit ? t.accent2 : t.danger),
                    { marginTop: spacing.s1, minHeight: 13 },
                  ]}
                >
                  {outcome.crit ? '✦ Natural 20 ✦' : outcome.fumble ? 'Natural 1' : ''}
                </Text>
              </>
            ) : (
              <Text
                style={{
                  fontFamily: fonts.bodyItalic,
                  fontStyle: 'italic',
                  fontSize: 14,
                  color: t.chromeFaint,
                  marginTop: 10,
                }}
              >
                Casting the bones…
              </Text>
            )}
          </View>

          {/* actions */}
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 18, width: 248 }}>
            <MkButton
              label="Reroll"
              icon="d20"
              variant="ghost"
              onPress={reroll}
              style={{ flex: 1 }}
            />
            <MkButton
              label="Done"
              onPress={() => {
                if (outcome) onDone(outcome);
              }}
              disabled={!outcome}
              style={{ flex: 1 }}
            />
          </View>
        </Animated.View>
      </View>
    </Scrim>
  );
}
