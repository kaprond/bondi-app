import { useEffect, useRef, useState } from 'react';
import { Linking, NativeScrollEvent, NativeSyntheticEvent, Pressable, ScrollView, ScrollViewInstance, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';
import { H, PillButton, T, Wordmark } from './ui';
import { track } from '../track';
import { haptic } from '../haptics';

/** First open: three swipe cards that show the whole game, then the 18+ gate. */
const CARDS: { big: string; line: string; art: string[] }[] = [
  { big: 'ASK\nANYTHING.', line: 'who’s late, who wins, who caves.', art: ['⏰', '⚽', '💍'] },
  { big: 'CREW\nCALLS IT.', line: 'everyone picks a side with free coins.', art: ['🙋', '🙅', '🙋'] },
  { big: 'WINNERS\nTAKE THE POT.', line: 'right calls split it. receipts forever.', art: ['🏆', '🪙', '🔥'] },
];

export function Welcome({ onAccept, topInset, bottomInset, invitedBy }: { onAccept: () => void; topInset: number; bottomInset: number; invitedBy?: string }) {
  const { width } = useWindowDimensions();
  const [i, setI] = useState(0);
  const [h, setH] = useState(0);
  const [agreed, setAgreed] = useState(false);
  const list = useRef<ScrollViewInstance>(null);
  useEffect(() => { track('welcome_seen', { invited: !!invitedBy }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const last = i === CARDS.length - 1;
  const go = (n: number) => { haptic.tap(); setI(n); list.current?.scrollTo({ x: n * width, animated: true }); };
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => setI(Math.round(e.nativeEvent.contentOffset.x / Math.max(width, 1)));

  return (
    <View style={[styles.page, { paddingTop: topInset + 12, paddingBottom: bottomInset + 20 }]}>
      <View style={styles.top}>
        <Wordmark size={26} color={colors.ink} />
        {!last && <Pressable onPress={() => go(CARDS.length - 1)} hitSlop={12} accessibilityRole="button"><T weight="bold" color={colors.ink}>skip</T></Pressable>}
      </View>

      <ScrollView ref={list} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onScroll} onScroll={onScroll} scrollEventThrottle={64} style={{ flex: 1 }} onLayout={(e) => setH(e.nativeEvent.layout.height)}>
        {CARDS.map((c, n) => (
          <View key={n} style={[styles.card, { width, height: h || undefined }]}>
            <View style={styles.art}>
              {c.art.map((a, k) => (
                <View key={k} style={[styles.sticker, { transform: [{ rotate: `${(k - 1) * 8}deg` }, { translateY: k === 1 ? -14 : 0 }] }]}>
                  <T size={46}>{a}</T>
                </View>
              ))}
            </View>
            <H size={58} color={colors.ink} style={{ lineHeight: 54, letterSpacing: -2.5 }}>{c.big}</H>
            <T weight="bold" size={19} color={colors.ink}>{c.line}</T>
          </View>
        ))}
      </ScrollView>

      <View style={styles.foot}>
        {invitedBy && (
          <View style={styles.invite}>
            <T size={20}>🎉</T>
            <T weight="bold" color={colors.inkFixed} style={{ flex: 1 }}>@{invitedBy} invited you · you both get +10</T>
          </View>
        )}
        <View style={styles.dots}>
          {CARDS.map((_, n) => <View key={n} style={[styles.dot, n === i && styles.dotOn]} />)}
        </View>
        {last && (
          <Pressable onPress={() => { haptic.tap(); setAgreed(!agreed); }} style={styles.terms} accessibilityRole="checkbox" accessibilityState={{ checked: agreed }} accessibilityLabel="I agree to the terms of use. Zero tolerance for objectionable content or abusive users.">
            <View style={[styles.box, agreed && styles.boxOn]}>{agreed && <Ionicons name="checkmark" size={18} color={colors.white} />}</View>
            <T size={13} weight="semi" color={colors.ink} style={{ flex: 1 }}>
              I agree to the{' '}
              <T size={13} weight="bold" color={colors.ink} style={{ textDecorationLine: 'underline' }} onPress={() => Linking.openURL('https://app.letsjamnow.com/terms')}>terms of use</T>
              . zero tolerance for objectionable content or abusive users: it gets removed and the account banned.
            </T>
          </Pressable>
        )}
        {last
          ? <PillButton label={invitedBy ? 'i’m 18+ · join the crew' : 'i’m 18+ · let’s go'} disabled={!agreed} onPress={() => { if (!agreed) return; track('terms_accepted'); onAccept(); }} />
          : <PillButton label="next" onPress={() => go(i + 1)} />}
        <T size={12} weight="semi" color={colors.ink} style={{ textAlign: 'center' }}>18+ · coins are free, never cash</T>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.hero },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22 },
  card: { paddingHorizontal: 22, justifyContent: 'center', gap: 16 },
  art: { flexDirection: 'row', gap: 14, marginBottom: 18 },
  sticker: { width: 86, height: 86, borderRadius: 24, backgroundColor: colors.white, borderWidth: 3, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center',
    shadowColor: colors.ink, shadowOpacity: 1, shadowRadius: 0, shadowOffset: { width: 4, height: 4 }, elevation: 4 },
  foot: { paddingHorizontal: 22, gap: 14 },
  terms: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.white, borderRadius: radius.card, paddingHorizontal: 14, paddingVertical: 12 },
  box: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: colors.brand, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: colors.brand },
  invite: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.white, borderRadius: radius.card, borderWidth: 2, borderColor: colors.ink, paddingHorizontal: 14, paddingVertical: 10 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: 'rgba(10,10,10,0.25)' },
  dotOn: { width: 28, backgroundColor: colors.ink },
});
