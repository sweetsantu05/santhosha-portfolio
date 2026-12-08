export type ToyReaction = { dialogue: string; expression: 'surprised' | 'happy' | 'curious' | 'sleepy'; priority: number; cooldownMs: number; durationMs: number }

/** Dialogue strings visible in the authorized reference's original character layer. */
export const toyReactions: Record<string, ToyReaction> = {
  book: { dialogue: 'ow, that’s a whole book.', expression: 'surprised', priority: 2, cooldownMs: 850, durationMs: 2200 },
  cassette: { dialogue: 'hey, that’s my mixtape.', expression: 'curious', priority: 2, cooldownMs: 850, durationMs: 2200 },
  camera: { dialogue: 'no photos, please.', expression: 'sleepy', priority: 2, cooldownMs: 850, durationMs: 2200 },
  nokia: { dialogue: 'that phone is heavier than it looks.', expression: 'surprised', priority: 3, cooldownMs: 850, durationMs: 2400 },
  watch: { dialogue: 'ow, that’s metal.', expression: 'surprised', priority: 2, cooldownMs: 850, durationMs: 2200 },
  duck: { dialogue: 'did that just squeak?', expression: 'curious', priority: 2, cooldownMs: 850, durationMs: 2200 },
  chai: { dialogue: 'careful, that’s glass!', expression: 'surprised', priority: 3, cooldownMs: 850, durationMs: 2400 },
  hourglass: { dialogue: 'ow, that’s heavy.', expression: 'surprised', priority: 2, cooldownMs: 850, durationMs: 2200 },
  feather: { dialogue: 'what the... feather?', expression: 'curious', priority: 2, cooldownMs: 850, durationMs: 2200 },
  flute: { dialogue: 'that’s a flute, not a stick.', expression: 'curious', priority: 3, cooldownMs: 850, durationMs: 2400 },
  nautilus: { dialogue: 'hey, careful with the shell.', expression: 'surprised', priority: 2, cooldownMs: 850, durationMs: 2200 },
  magnifier: { dialogue: 'careful, that’s glass!', expression: 'surprised', priority: 3, cooldownMs: 850, durationMs: 2400 },
}
