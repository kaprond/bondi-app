import { Appearance } from 'react-native';

/** LetsJam brand tokens (brand C, Dec 2026): one loud teal, ink black, paper white. Inter Tight.
 *  Token names are kept from the old palette so every screen picks the new look up without edits:
 *  brand = primary actions (black pills, selected chips), sky/brandSoft = the teal, yellow = the highlight (now teal). */
const light = {
  brand: '#0095B6',      // primary buttons, selected chips, links: LetsJam blue
  brandSoft: '#00B4D8',  // teal accents (eyebrows)
  sky: '#00B4D8',        // full-width teal sections
  deep: '#0A0A0A',       // headings
  ink: '#0A0A0A',        // body text
  muted: '#5C6368',
  cloud: '#F4F4F1',      // page background (paper)
  tint: '#DDF5FA',       // selected surfaces (teal wash)
  line: '#E2E2DD',
  white: '#FFFFFF',
  yellow: '#00B4D8',     // highlight word / badges: now the teal
  sun: '#F9C500',        // coins only
  orange: '#FF5A1F',     // loss / promo
  royal: '#0095B6',      // feature cards (challenge card): blue, not black
  hero: '#00B4D8',       // hero bands and onboarding: teal with ink text
  blue: '#007A96',
  navy: '#007A96',
  win: '#14B87A',
  scrim: 'rgba(10, 10, 10, 0.55)',
  card: '#FFFFFF',       // surfaces (cards, sheets, inputs)
  inkFixed: '#0A0A0A',   // text on always-light surfaces (teal, white QR box)
  deepFixed: '#0A0A0A',
  mutedFixed: '#5C6368',
};

/** One look everywhere: the brand is a light, loud look, so dark mode is off (app.json is light-only too). */
export const isDark = false;
void Appearance;
export const colors = light;

export const fonts = {
  display: 'InterTight_800ExtraBold',
  displaySemi: 'InterTight_700Bold',
  displayHeavy: 'InterTight_900Black',
  body: 'InterTight_500Medium',
  bodySemi: 'InterTight_600SemiBold',
  bodyBold: 'InterTight_700Bold',
};

export const radius = { card: 22, sheet: 30, pill: 999 };

/** Hard offset shadows, no blur: the brand's sticker look. */
export const shadow = {
  soft: { shadowColor: '#007A96', shadowOpacity: 0.25, shadowRadius: 0, shadowOffset: { width: 5, height: 5 }, elevation: 4 },
  button: { shadowColor: '#007A96', shadowOpacity: 0.35, shadowRadius: 0, shadowOffset: { width: 3, height: 3 }, elevation: 3 },
};
