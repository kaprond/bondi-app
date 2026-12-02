import { StyleSheet, Text, View, ViewStyle, StyleProp } from 'react-native';
import { colors, fonts } from '../theme';

/** Brand C surfaces. The old glossy blob art is gone; names are kept so screens don't change. */

/** Teal header band: ink text, highlight word white with a hard shadow. */
export function BlobHeader({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.header, style]}>{children}</View>;
}

/** Teal block with a hard black shadow, for empty and coming-soon screens. */
export function BlobBanner({ style }: { style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.banner, style]}>
      <Text style={styles.bannerText} accessible={false}>CALL IT.</Text>
    </View>
  );
}

/** The hero block on the welcome screen: giant black CALL IT. on teal. */
export function HeroBlock({ size }: { size: number }) {
  return (
    <View style={[styles.hero, { width: size, height: size }]} accessibilityLabel="letsjam, call it">
      <Text style={[styles.heroText, { fontSize: size * 0.36, lineHeight: size * 0.32, letterSpacing: -size * 0.02 }]}>{'CALL\nIT.'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { overflow: 'hidden', borderBottomLeftRadius: 32, borderBottomRightRadius: 32, backgroundColor: colors.hero, borderBottomWidth: 3, borderColor: colors.ink },
  banner: { width: '100%', maxWidth: 420, aspectRatio: 2.8, borderRadius: 28, backgroundColor: colors.sky, borderWidth: 3, borderColor: colors.ink,
    shadowColor: colors.ink, shadowOpacity: 1, shadowRadius: 0, shadowOffset: { width: 8, height: 8 }, elevation: 6, alignItems: 'center', justifyContent: 'center' },
  bannerText: { fontFamily: fonts.displayHeavy, fontSize: 64, letterSpacing: -2.5, color: colors.inkFixed },
  hero: { alignSelf: 'center', borderRadius: 36, backgroundColor: colors.sky, padding: 24, justifyContent: 'flex-end',
    shadowColor: '#FFFFFF', shadowOpacity: 1, shadowRadius: 0, shadowOffset: { width: 10, height: 10 }, elevation: 8 },
  heroText: { fontFamily: fonts.displayHeavy, color: colors.inkFixed, paddingTop: 8 },
});
