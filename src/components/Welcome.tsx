import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { colors, radius } from '../theme';
import { H, PillButton, T } from './ui';
import { HeroBlock } from './Blob';
import { useEffect } from 'react';
import { track } from '../track';

export function Welcome({ onAccept, topInset, bottomInset, invitedBy }: { onAccept: () => void; topInset: number; bottomInset: number; invitedBy?: string }) {
  const { width, height } = useWindowDimensions();
  useEffect(() => { track('welcome_seen', { invited: !!invitedBy }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const hero = Math.min(width - 44, 360, height * 0.4);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.royal }} contentContainerStyle={[styles.wrap, { paddingTop: topInset + 16, paddingBottom: bottomInset + 24 }]}>
      <HeroBlock size={hero} />
      <View style={{ gap: 8 }}>
        <H size={40} color={colors.white}>call it with{'\n'}your <H size={40} color={colors.yellow}>crew</H></H>
        <T weight="bold" size={17} color={colors.white}>call anything with your crew. free coins.</T>
      </View>
      {invitedBy && (
        <View style={styles.invite}>
          <T size={22}>🎉</T>
          <View style={{ flex: 1 }}>
            <T weight="bold" color={colors.deepFixed}>@{invitedBy} invited you</T>
            <T size={13} weight="semi" color={colors.deepFixed}>join now and you both get +10 coins</T>
          </View>
        </View>
      )}
      <View style={{ gap: 12 }}>
        <PillButton label={invitedBy ? "i’m 18+ · let’s go" : "i’m 18+ · play a round"} variant="white" onPress={onAccept} />
        <T size={12} color={colors.white} style={{ textAlign: 'center' }}>18+ · coins are free, never cash</T>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 1, paddingHorizontal: 22, gap: 18, justifyContent: 'space-between' },
  invite: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.yellow, borderRadius: radius.card, paddingHorizontal: 16, paddingVertical: 12 },
});
