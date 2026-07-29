// Fast-variant attack/damage result cards — design spec §7.4 'card' phase /
// dice-integration.jsx AttackResultCard (267–307) + DamageResultCard (308–330),
// styling from dice-integration.css .mkdi-rescard. The host (encounter flow)
// positions the cards; they animate in per §8 mkdiCardUp when motion allows.

import React, { ReactNode, useEffect } from 'react';
import { Pressable, StyleProp, Text, View, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { DieShape } from '@/dice/DieShape';
import { formatMod, type DieSides } from '@/dice/core';
import { alpha, mix } from '@/theme/color';
import { motion } from '@/theme/motion';
import { radii, spacing } from '@/theme/theme';
import { useTheme } from '@/theme/ThemeProvider';
import { body, fonts, label, numeral, title, typeScale } from '@/theme/typography';
import { Chip } from '@/ui/Chip';
import { MkButton } from '@/ui/MkButton';

export interface DamageDice {
  n: number;
  sides: DieSides;
}

/** attack resolution as read from the d20 (dice-integration.jsx resolveAttack) */
export interface AttackResult {
  die: number;
  total: number;
  crit: boolean;
  fumble: boolean;
  hit: boolean;
}

function CardShell({
  children,
  onClose,
  style,
}: {
  children: ReactNode;
  onClose: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { t, motionEnabled } = useTheme();
  const up = useSharedValue(motionEnabled ? 0 : 1);
  useEffect(() => {
    if (motionEnabled) {
      up.value = withTiming(1, {
        duration: motion.cardUp.duration,
        easing: Easing.bezier(...motion.cardUp.easing),
      });
    }
  }, [motionEnabled, up]);
  const anim = useAnimatedStyle(() => ({
    opacity: up.value,
    transform: [
      { translateY: motion.cardUp.translateY * (1 - up.value) },
      { scale: motion.cardUp.fromScale + (1 - motion.cardUp.fromScale) * up.value },
    ],
  }));
  return (
    <Animated.View
      style={[
        {
          alignSelf: 'stretch',
          borderRadius: radii.lg,
          paddingTop: spacing.s3,
          paddingHorizontal: 14,
          paddingBottom: 10,
          backgroundColor: t.stone,
          borderWidth: 1,
          borderColor: alpha(t.accent, 0.26),
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.5,
          shadowRadius: 20,
          elevation: 12,
        },
        anim,
        style,
      ]}
    >
      {children}
      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="Dismiss"
        hitSlop={{ top: 12, bottom: 12, left: 40, right: 40 }}
        style={{ marginTop: 9, paddingVertical: spacing.s1, alignItems: 'center' }}
      >
        <Text style={label('sm', t.chromeFaint)}>tap anywhere to dismiss</Text>
      </Pressable>
    </Animated.View>
  );
}

function CardHead({ system, text }: { system?: string; text: string }) {
  const { t } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 7,
      }}
    >
      {system ? <Chip label={system} /> : null}
      <Text style={label('md', t.chromeFaint)}>{text}</Text>
    </View>
  );
}

export function AttackResultCard({
  system,
  itemName,
  attack,
  hitBonus,
  targetAc,
  damageOptions,
  onDamage,
  onClose,
  style,
}: {
  system?: string;
  itemName: string;
  attack: AttackResult;
  hitBonus: number;
  targetAc: number;
  /** on-hit next steps, e.g. [{ dd: { n: 1, sides: 8 }, label: 'Damage 1d8' }] */
  damageOptions?: { dd: DamageDice; label: string }[];
  onDamage?: (dd: DamageDice, label: string) => void;
  onClose: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { t } = useTheme();
  const band = attack.crit ? 'Crit!' : attack.fumble ? 'Fumble' : attack.hit ? 'Hit' : 'Miss';
  const outcome = attack.crit
    ? { bg: t.accent2, fg: t.onAccent2, border: undefined as string | undefined }
    : attack.fumble
      ? { bg: mix(t.danger, '#140605', 26), fg: mix(t.danger, '#ffffff', 60), border: t.danger }
      : attack.hit
        ? { bg: t.accent, fg: t.accentInk, border: undefined }
        : { bg: alpha('#000000', 0.34), fg: t.chromeDim, border: t.hairline };
  return (
    <CardShell onClose={onClose} style={style}>
      <CardHead system={system} text={`${itemName} · Attack`} />
      <View style={{ flexDirection: 'row', gap: 7, marginTop: 9 }}>
        <View
          style={{
            flex: 0.9,
            borderRadius: 9,
            paddingVertical: 9,
            paddingHorizontal: 6,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: alpha('#000000', 0.28),
            borderWidth: 1,
            borderColor: alpha(t.accent, 0.22),
          }}
        >
          <Text
            style={{
              fontFamily: fonts.numeral,
              fontSize: 33,
              lineHeight: 34,
              fontVariant: ['tabular-nums'],
              color: t.accent,
            }}
          >
            {attack.total}
          </Text>
          <Text
            style={[
              body(typeScale.cap, t.chromeFaint),
              { marginTop: spacing.s1, fontVariant: ['tabular-nums'] },
            ]}
          >
            {`1d20 ${formatMod(hitBonus)} · [${attack.die}]`}
          </Text>
        </View>
        <View
          style={{
            flex: 1.1,
            borderRadius: 9,
            paddingVertical: 9,
            paddingHorizontal: 6,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: outcome.bg,
            borderWidth: outcome.border ? 1 : 0,
            borderColor: outcome.border,
          }}
        >
          <Text style={[title(21, outcome.fg), { textTransform: 'uppercase' }]}>{band}</Text>
          <Text
            style={[body(11.5, outcome.fg), { marginTop: spacing.s1, opacity: 0.85 }]}
          >{`vs AC ${targetAc}`}</Text>
        </View>
      </View>
      {attack.hit && damageOptions && damageOptions.length > 0 ? (
        <View style={{ flexDirection: 'row', gap: spacing.s2, marginTop: 10 }}>
          {damageOptions.map((opt) => (
            <MkButton
              key={opt.label}
              label={opt.label}
              icon="sword"
              onPress={() => onDamage?.(opt.dd, opt.label)}
              style={{ flex: 1 }}
            />
          ))}
        </View>
      ) : !attack.hit ? (
        <Text style={[body(13, t.chromeDim), { textAlign: 'center', marginTop: 9 }]}>
          The blow goes wide — no damage.
        </Text>
      ) : null}
    </CardShell>
  );
}

export function DamageResultCard({
  system,
  itemName,
  label: rollLabel,
  rolls,
  sides,
  dmgBonus,
  total,
  onClose,
  style,
}: {
  system?: string;
  itemName: string;
  /** roll label from the chosen damage option, e.g. 'Damage 1d8' */
  label: string;
  rolls: number[];
  sides: DieSides;
  dmgBonus: number;
  total: number;
  onClose: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { t } = useTheme();
  return (
    <CardShell onClose={onClose} style={style}>
      <CardHead system={system} text={`${itemName} · ${rollLabel}`} />
      <View style={{ alignItems: 'center', marginTop: 7 }}>
        <Text
          style={[
            numeral('hero', t.accent),
            {
              textShadowColor: t.runeGlow,
              textShadowOffset: { width: 0, height: 0 },
              textShadowRadius: 18,
            },
          ]}
        >
          {total}
        </Text>
        <Text
          style={[
            body(typeScale.cap, t.chromeFaint),
            { marginTop: spacing.s1, fontVariant: ['tabular-nums'] },
          ]}
        >
          {`${rolls.length}d${sides}${dmgBonus !== 0 ? ` ${formatMod(dmgBonus)}` : ''}`}
        </Text>
      </View>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 5,
          marginTop: 11,
        }}
      >
        {rolls.map((v, i) => (
          <DieShape key={i} sides={sides} value={v} size={36} />
        ))}
        {dmgBonus !== 0 ? (
          <Text
            style={{
              fontFamily: fonts.numeral,
              fontSize: 13,
              fontVariant: ['tabular-nums'],
              color: t.chromeFaint,
            }}
          >
            {formatMod(dmgBonus)}
          </Text>
        ) : null}
      </View>
      <Text style={[body(13, t.chromeDim), { textAlign: 'center', marginTop: 9 }]}>
        {'Deal '}
        <Text style={{ fontFamily: fonts.bodySemi, color: t.chromeText }}>{total} damage</Text>
        {' to the target.'}
      </Text>
    </CardShell>
  );
}
