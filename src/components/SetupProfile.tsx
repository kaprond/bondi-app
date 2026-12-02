import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radius } from '../theme';
import { H, T } from './ui';
import { pop } from './ui';
import { ProfileEditor } from './ProfileScreen';

/** Onboarding step 2: pick a look and a handle so friends can find you. */
export function SetupProfile({ topInset, onDone }: { topInset: number; onDone: () => void }) {
  return (
    <LinearGradient colors={[colors.hero, colors.hero]} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[styles.body, { paddingTop: topInset + 24 }]} keyboardShouldPersistTaps="handled">
        <View style={styles.between}>
          <T weight="bold" color={colors.ink}>last step</T>
          <Pressable onPress={onDone} accessibilityRole="button" hitSlop={10}><T weight="bold" color={colors.ink}>skip</T></Pressable>
        </View>
        <H size={44} color={colors.ink}>make it <H size={44} color={colors.white} style={pop}>yours</H></H>
        <View style={styles.card}><ProfileEditor onSave={onDone} saveLabel="let’s goooo" /></View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  body: { padding: 20, gap: 12, paddingBottom: 40 },
  between: { flexDirection: 'row', justifyContent: 'space-between' },
  card: { backgroundColor: colors.cloud, borderRadius: radius.sheet, padding: 18, marginTop: 8 },
});
