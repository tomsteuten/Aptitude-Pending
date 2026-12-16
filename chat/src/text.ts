// Free typing: every typed reply is sorted into a type, in this order, and each type has a reply that makes sense
// whatever was typed (docs/chat/script.md#free-typing). The player's words are only ever quoted, never paraphrased.

export type Kind = 'right' | 'mash' | 'question' | 'refusal' | 'rude' | 'other';

const refusal = /^(no|nope|nah|not telling|no comment|why|idk|dunno|i don'?t know|don'?t know|i don'?t remember|can'?t remember|i can'?t remember|none|nothing|pass)$/i;
const rude = /\b(fuck\w*|shit\w*|piss\w*|bollocks|bastard\w*|crap\w*|wtf|stfu|twat\w*|dick\w*|arse\w*|ass|asshole|bitch\w*|cunt\w*|bloody)\b/i;

/** One word that starts with four neighbouring keys in a row (asdf…, qwer…, lkjh…): a hand on the keyboard. Words
 * that merely contain such a run (property, liberty) are not caught. */
const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
function keyRun(raw: string) {
  const s = raw.trim().toLowerCase();
  if (/\s/.test(s)) return false;
  for (const row of rows) for (const r of [row, [...row].reverse().join('')])
    for (let i = 0; i + 4 <= r.length; i++) if (s.startsWith(r.slice(i, i + 4))) return true;
  return false;
}

export function classify(raw: string, right: (s: string) => boolean): Kind {
  const s = raw.trim();
  if (right(s)) return 'right';
  const letters = s.match(/\p{L}/gu) ?? [];
  const compact = s.replace(/\s+/g, '').toLowerCase();
  const ascii = letters.length > 0 && letters.every(l => /[a-z]/i.test(l));
  if (!letters.length || /^(.)\1+$/u.test(compact) || (ascii && letters.length >= 3 && !/[aeiouy]/i.test(s)) || keyRun(s)) return 'mash';
  if (/\?\s*$/.test(s)) return 'question';
  if (refusal.test(s.replace(/[.!…\s]+$/u, ''))) return 'refusal';
  if (rude.test(s)) return 'rude';
  return 'other';
}

/** Long replies are cut short where they are quoted back. */
export const quoteOf = (s: string) => { const t = s.trim().replace(/\s+/g, ' '); return t.length > 200 ? `${t.slice(0, 197)}…` : t; };

const word = (s: string, w: string) => w.trim().length > 0 && new RegExp(`(^|[^\\p{L}])${w.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}])`, 'iu').test(s);

export const dog = {
  right: (s: string) => /\b(never|didn'?t|did not|no dog|not have|had no|never had)\b/i.test(s),
  replies: { right: '…how did you know that\'s what i\'d ask', mash: 'stop it. i\'m serious', question: 'just answer it. please', refusal: 'you don\'t remember', rude: 'fine. shout at me. just answer', other: '…' } as Record<Kind, string>,
};
export const onlyYou = (contact: string) => ({
  right: (s: string) => /lighthouse/i.test(s) || word(s, contact),
  replies: { right: '…yes. how do you know that', mash: 'please', question: 'anything. something about us', refusal: 'ok', rude: 'ok. ok', other: '' } as Record<Kind, string>,
});
export const mentionsLighthouse = (s: string) => /lighthouse/i.test(s);
export const names = (s: string, contact: string) => word(s, contact);
