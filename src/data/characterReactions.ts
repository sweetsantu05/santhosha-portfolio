import { referenceCharacterCopy } from './referenceCharacterCopy'
import { homeQuestions } from './homeQuestions'
export type CharacterTarget = 'profile' | 'footer' | 'visible'
export type CharacterExpression = 'neutral' | 'happy' | 'curious' | 'surprised' | 'sleepy' | 'ticklish' | 'annoyed' | 'concerned' | 'confused' | 'musical' | 'closed-eye-smile'
export type CharacterTrigger = 'profile-poke' | 'profile-poke-milestone' | 'profile-rapid-poke' | 'profile-wake-interaction' | 'profile-hover' | 'profile-sleep-hover' | 'profile-focus' | 'profile-idle' | 'profile-wake-return' | 'theme-dark' | 'theme-light' | 'music-play' | 'footer-touch' | 'toy-contact' | 'profile-hiring'
export type ReactionVerification = 'reference-observed' | 'user-reported' | 'user-screenshot' | 'existing-local' | 'public-source'

export type CharacterReaction = {
  id: string
  text: string
  trigger: CharacterTrigger | `reference-${string}`
  target: 'profile' | 'footer'
  context?: string
  expression: CharacterExpression
  eyeState: 'open' | 'blink' | 'closed' | 'squint'
  pupilPosition: 'cursor' | 'center' | 'object' | 'hidden'
  eyebrowState: 'rest' | 'raised' | 'furrowed' | 'tilted'
  mouthShape: 'rest' | 'smile' | 'open' | 'frown' | 'neutral'
  blush: boolean
  headMotion: 'none' | 'tilt' | 'shake' | 'wiggle' | 'bob'
  bodyMotion: 'none' | 'recoil' | 'wiggle'
  speechSound: boolean
  expressionSound: 'none' | 'happy' | 'surprised' | 'sleepy' | 'ticklish' | 'wake'
  durationMs: number
  cooldownMs: number
  priority: number
  interrupt: 'replace' | 'ignore-lower' | 'queue'
  selectionWeight: number
  verification: ReactionVerification
}

const make = (
  id: string,
  text: string,
  trigger: CharacterReaction['trigger'],
  target: CharacterReaction['target'],
  expression: CharacterExpression,
  verification: ReactionVerification,
  options: Partial<Pick<CharacterReaction, 'context' | 'eyeState' | 'pupilPosition' | 'eyebrowState' | 'mouthShape' | 'blush' | 'headMotion' | 'bodyMotion' | 'speechSound' | 'expressionSound' | 'durationMs' | 'cooldownMs' | 'priority' | 'interrupt' | 'selectionWeight'>> = {},
): CharacterReaction => ({
  id, text, trigger, target, expression, verification,
  eyeState: 'open', pupilPosition: 'cursor', eyebrowState: 'rest', mouthShape: 'neutral', blush: false,
  headMotion: 'none', bodyMotion: 'none', speechSound: true, expressionSound: 'none',
  durationMs: 2400, cooldownMs: 320, priority: 2, interrupt: 'ignore-lower', selectionWeight: 1,
  ...options,
})

/** Known copy and trigger mappings. Status distinguishes reference/user evidence from local copy. */
export const characterReactionRegistry: CharacterReaction[] = [
  ...homeQuestions.map(question => make(question.reactionId, question.answer, 'profile-hiring', 'profile', question.expression, 'existing-local', {
    context: question.question, mouthShape: question.expression === 'happy' || question.expression === 'closed-eye-smile' ? 'smile' : 'neutral',
    eyebrowState: question.expression === 'concerned' ? 'tilted' : question.expression === 'curious' ? 'raised' : 'rest',
    blush: question.expression === 'closed-eye-smile', durationMs: 3200, priority: 6, interrupt: 'replace', cooldownMs: 0,
  })),
  make('profile.poke.hi', 'hi :)', 'profile-poke', 'profile', 'happy', 'reference-observed', { mouthShape: 'smile', blush: true, expressionSound: 'happy', priority: 3 }),
  make('profile.poke.here', "i'm right here.", 'profile-poke', 'profile', 'curious', 'existing-local', { eyebrowState: 'raised', mouthShape: 'neutral' }),
  make('profile.poke.enough', "that's enough.", 'profile-poke', 'profile', 'annoyed', 'existing-local', { eyebrowState: 'furrowed', mouthShape: 'frown' }),
  make('profile.poke.seriously', 'seriously?', 'profile-poke', 'profile', 'surprised', 'existing-local', { mouthShape: 'open', expressionSound: 'surprised' }),
  make('profile.poke.stop', 'stop it.', 'profile-poke', 'profile', 'annoyed', 'existing-local', { eyebrowState: 'furrowed', mouthShape: 'frown' }),
  make('profile.poke.cant-see', "you can't see me", 'profile-poke', 'profile', 'confused', 'existing-local', { eyebrowState: 'tilted', eyeState: 'squint' }),
  make('profile.poke.pause', '...', 'profile-poke', 'profile', 'neutral', 'existing-local', { speechSound: false, priority: 1 }),
  make('profile.poke.milestone', "you've poked me {{count}} times. we're friends now.", 'profile-poke-milestone', 'profile', 'happy', 'user-reported', { context: 'every eighth trusted activation', mouthShape: 'smile', blush: true, expressionSound: 'happy', priority: 5, interrupt: 'replace' }),
  make('profile.poke.rapid', 'oh, hi.', 'profile-rapid-poke', 'profile', 'surprised', 'existing-local', { mouthShape: 'open', expressionSound: 'surprised', priority: 4 }),
  make('profile.wake.clicked', "i wasn't sleeping. i was thinking.", 'profile-wake-interaction', 'profile', 'curious', 'user-reported', { mouthShape: 'smile', expressionSound: 'wake', priority: 5, interrupt: 'replace' }),
  make('profile.hover.curious', 'curious?', 'profile-hover', 'profile', 'curious', 'existing-local', { eyebrowState: 'raised', speechSound: false, durationMs: 1500, priority: 1 }),
  make('profile.hover.sleepy', "hey, i can't see.", 'profile-sleep-hover', 'profile', 'sleepy', 'user-reported', { eyeState: 'closed', pupilPosition: 'hidden', expressionSound: 'sleepy', priority: 4 }),
  make('profile.focus.yes', 'yes?', 'profile-focus', 'profile', 'curious', 'existing-local', { speechSound: false, priority: 1 }),
  make('profile.idle.long-day', 'sorry, long day.', 'profile-idle', 'profile', 'sleepy', 'user-reported', { eyeState: 'closed', pupilPosition: 'hidden', expressionSound: 'sleepy', durationMs: 3000, priority: 3 }),
  make('profile.wake.return', "you're back. i didn't go anywhere.", 'profile-wake-return', 'profile', 'curious', 'user-reported', { expressionSound: 'wake', priority: 5, interrupt: 'replace' }),
  make('profile.wake.warn', 'warn me next time.', 'profile-wake-return', 'profile', 'concerned', 'user-reported', { eyebrowState: 'tilted', priority: 5, interrupt: 'replace' }),
  make('profile.theme.dark', 'who turned off the lights?', 'theme-dark', 'profile', 'surprised', 'user-screenshot', { mouthShape: 'open', expressionSound: 'surprised', priority: 5, interrupt: 'replace' }),
  make('profile.theme.light', 'ah, daylight.', 'theme-light', 'profile', 'curious', 'user-reported', { eyebrowState: 'raised', priority: 5, interrupt: 'replace' }),
  make('profile.music.name', 'a little tune for you.', 'music-play', 'profile', 'musical', 'existing-local', { mouthShape: 'smile', headMotion: 'bob', expressionSound: 'happy', priority: 4 }),
  make('footer.touch.ticklish', 'that tickles.', 'footer-touch', 'footer', 'ticklish', 'user-reported', { mouthShape: 'smile', blush: true, headMotion: 'wiggle', bodyMotion: 'wiggle', expressionSound: 'ticklish', durationMs: 1800, priority: 4 }),
]

const toyCopy: Array<[string, string, CharacterExpression, ReactionVerification]> = [
  ['book', 'ow, that’s a whole book.', 'surprised', 'existing-local'],
  ['cassette', "hey, that's my mixtape.", 'curious', 'existing-local'],
  ['camera', 'no photos, please.', 'sleepy', 'existing-local'],
  ['nokia', 'that phone is heavier than it looks.', 'surprised', 'user-screenshot'],
  ['watch', "ow, that's metal.", 'surprised', 'existing-local'],
  ['duck', 'did that just squeak?', 'curious', 'existing-local'],
  ['chai', "careful, that's glass!", 'surprised', 'user-screenshot'],
  ['hourglass', "ow, that's heavy.", 'surprised', 'existing-local'],
  ['feather', 'what the... feather?', 'curious', 'existing-local'],
  ['flute', "that's a flute, not a stick.", 'curious', 'user-screenshot'],
  ['nautilus', 'hey, careful with the shell.', 'surprised', 'existing-local'],
  ['magnifier', "careful, that's glass!", 'surprised', 'user-screenshot'],
]

for (const [toy, text, expression, verification] of toyCopy) {
  characterReactionRegistry.push(make(`footer.toy.${toy}`, text, 'toy-contact', 'footer', expression, verification, {
    context: toy, mouthShape: expression === 'surprised' ? 'open' : 'neutral',
    expressionSound: expression === 'surprised' ? 'surprised' : 'none', headMotion: 'tilt', bodyMotion: 'recoil',
    durationMs: 2400, cooldownMs: 600, priority: 3,
  }))
}

for (const [collection, copy] of Object.entries(referenceCharacterCopy)) {
  if (collection === 'things') continue
  const texts: readonly string[] = typeof copy === 'string' ? [copy] : copy as readonly string[]
  for (const target of ['profile', 'footer'] as const) texts.forEach((text, index) => {
    const footerPoke = target === 'footer' && collection === 'poke'
    const ticklish = footerPoke && text === 'that tickles.'
    const expression: CharacterExpression = ticklish ? 'ticklish' : ['dark', 'hard', 'hit', 'close', 'above', 'awake'].includes(collection) ? 'surprised' : collection === 'annoyed' ? 'annoyed' : collection === 'light' || collection === 'ignoring' ? 'confused' : ['hello', 'flirt', 'offHead', 'tidy'].includes(collection) || target === 'footer' && collection === 'lots' ? 'happy' : 'curious'
    characterReactionRegistry.push(make(`reference.${target}.${collection}.${index}`, text.replaceAll('{n}', '{{count}}'), `reference-${collection}`, target, expression, 'public-source', {
      mouthShape: expression === 'surprised' ? 'open' : expression === 'happy' || ticklish ? 'smile' : 'neutral',
      eyebrowState: footerPoke ? index % 2 ? 'raised' : 'tilted' : 'rest',
      ...(ticklish ? { expressionSound: 'ticklish', headMotion: 'wiggle', bodyMotion: 'wiggle' } as const : {}),
      blush: ['poke', 'flirt', 'hello'].includes(collection), priority: ['dark', 'light', 'awake'].includes(collection) ? 5 : 3,
      durationMs: collection === 'poke' ? 1500 : collection === 'annoyed' ? 1200 : 1900,
    }))
  })
}

export function reactionsFor(trigger: CharacterReaction['trigger'], target: CharacterReaction['target'], context?: string) {
  return characterReactionRegistry.filter(reaction => reaction.trigger === trigger && reaction.target === target && (context === undefined || !reaction.context || reaction.context === context))
}

export function selectReaction(trigger: CharacterReaction['trigger'], target: CharacterReaction['target'], recentIds: string[], context?: string) {
  const candidates = reactionsFor(trigger, target, context)
  if (!candidates.length) return null
  if (candidates.length === 1) return candidates[0]
  const recentWindow = Math.min(candidates.length - 1, 3)
  const recent = new Set(recentIds.slice(-recentWindow))
  const lastIndex = [...recentIds].reverse().map(id => candidates.findIndex(reaction => reaction.id === id)).find(index => index !== undefined && index >= 0) ?? -1
  for (let offset = 1; offset <= candidates.length; offset += 1) {
    const candidate = candidates[(lastIndex + offset) % candidates.length]
    if (!recent.has(candidate.id)) return candidate
  }
  return candidates[0]
}

export function reactionForToy(toyId: string) {
  return reactionsFor('toy-contact', 'footer', toyId)[0] ?? null
}

/** Keep page-wide reactions with the one visible character closest to the viewport center. */
export function isPrimaryVisibleCharacter(element: HTMLElement | null) {
  if (!element) return false
  const candidates = [...document.querySelectorAll<HTMLElement>('[data-character-instance]')].flatMap(node => {
    const style = getComputedStyle(node)
    const rect = node.getBoundingClientRect()
    const opacity = Number(style.opacity)
    if (style.visibility !== 'visible' || style.display === 'none' || opacity < .1 || rect.width <= 0 || rect.height <= 0 || rect.bottom <= 0 || rect.top >= innerHeight || rect.right <= 0 || rect.left >= innerWidth) return []
    return [{ node, distance: Math.hypot(rect.left + rect.width / 2 - innerWidth / 2, rect.top + rect.height / 2 - innerHeight / 2) }]
  }).sort((a, b) => a.distance - b.distance)
  return candidates[0]?.node === element
}

export const reactionCounts = {
  entries: characterReactionRegistry.length,
  categories: new Set(characterReactionRegistry.map(reaction => reaction.trigger)).size,
  expressions: [...new Set(characterReactionRegistry.map(reaction => reaction.expression))],
}
