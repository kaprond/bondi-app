import { AppState, Platform } from 'react-native';

/**
 * App Tracking Transparency prompt (iOS only). Asked right at first launch, before onboarding
 * or any account data, so it shows before anything is collected. iOS only shows the system
 * prompt while the app is active, so we wait for that and retry once if it was too early.
 */
let done = false;
async function request() {
  const att = await import('expo-tracking-transparency');
  const cur = await att.getTrackingPermissionsAsync();
  if (cur.status !== 'undetermined' || !cur.canAskAgain) return true;
  const res = await att.requestTrackingPermissionsAsync();
  return res.status !== 'undetermined';
}
export function askTrackingOnce() {
  if (Platform.OS !== 'ios' || done) return;
  done = true;
  const run = async (attempt: number) => {
    try {
      if (await request()) return;
    } catch { return; }
    if (attempt < 3) setTimeout(() => run(attempt + 1), 1500);
  };
  const start = () => setTimeout(() => run(1), 800);
  if (AppState.currentState === 'active') start();
  else {
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') { sub.remove(); start(); } });
  }
}
