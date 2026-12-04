/**
 * First-pass topic filter for friend pools. The server runs a classifier too;
 * this gives instant feedback in the create form.
 */
const BLOCKED: { topic: string; words: RegExp }[] = [
  { topic: 'drinking or drugs', words: /\b(pass(es|ed)? out|blackout|drunk|wasted|vomit|puke|shots?|hangover|high|stoned|overdose)\b/i },
  { topic: 'health or injury', words: /\b(hospital|injur\w*|break (a|his|her) |sick|die|dies|death|hurt)\b/i },
  { topic: 'sex or dating', words: /\b(girlfriend|boyfriend|hook ?up|sleep with|sex|dating|date with|ex\b|kiss)\b/i },
  { topic: 'appearance', words: /\b(fat|ugly|weight|blonde|brunette|hot|looks)\b/i },
  { topic: 'crime or danger', words: /\b(arrest\w*|police|steal|fight|crash|jump off)\b/i },
  { topic: 'self-harm', words: /\b(self.?harm|suicid\w*|cut (him|her)self)\b/i },
];

/**
 * Slurs, hate, harassment and severe profanity (EN + NL). Same list as objectionable() in
 * 0026_ugc_safety.sql, which the server enforces on every name, pool, comment, chat message and clip.
 */
const OBJECTIONABLE = new RegExp(
  '\\b(n+i+g{2,}(e+r+|a+|a+h+|u+h+)[sz]?|f+a+g+(g+o+t+)?s?|r+e+t+a+r+d+(s|ed)?|k+i+k+e+s?|s+p+i+c+s?|c+h+i+n+k+s?|'
  + 'w+e+t+b+a+c+k+s?|t+r+a+n+n+(y|ie)s?|d+y+k+e+s?|c+u+n+t+s?|w+h+o+r+e+s?|s+l+u+t+s?|'
  + 'k+y+s|kill\\s+(your|ur)\\s*self|go\\s+die|'
  + 'kanker\\w*|tering\\w*|mongool\\w*|hoer(en)?|flikker\\w*|neger(s)?|nikker\\w*|kut(wijf|marokkaan\\w*)|'
  + 'heil\\s+hitler|sieg\\s+heil|white\\s+power)\\b', 'i');
const LEET: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's' };

/** True when text contains a slur, hate or abuse. Leetspeak (n1gg4, f4g) is caught too. */
export function objectionable(text: string | undefined | null): boolean {
  if (!text) return false;
  return OBJECTIONABLE.test(text.toLowerCase().replace(/[013457@$]/g, (c) => LEET[c]));
}

export const OBJECTIONABLE_MESSAGE = 'that contains words that aren’t allowed on LetsJam.';

export function blockedTopic(text: string): string | null {
  if (objectionable(text)) return 'hate or abuse';
  for (const b of BLOCKED) if (b.words.test(text)) return b.topic;
  return null;
}

/** Same rule as forfeit_problem() in 0018_irl_stakes.sql: a real-life stake is text only, never money. */
export function forfeitProblem(text: string | undefined): string | null {
  const t = (text ?? '').trim();
  if (!t) return null;
  if (t.length < 3) return 'make the real-life stake a bit longer.';
  if (t.length > 60) return 'keep the real-life stake under 60 characters.';
  if (/[€$£]|\b(eur|euro|euros|cash|money|geld|tikkie|bunq|paypal|revolut|venmo|iban|pay|pays|paid|payment|betaal\w*|transfer|overmaken|bet|bets|wager)\b/i.test(t))
    return 'no money in real-life stakes. keep it to things like buying a round or doing the dishes.';
  const topic = blockedTopic(t);
  return topic ? `real-life stakes about ${topic} aren’t allowed.` : null;
}
