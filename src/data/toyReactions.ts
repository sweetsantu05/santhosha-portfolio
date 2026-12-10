import { characterReactionRegistry } from './characterReactions'

export type ToyReaction = { dialogue: string; expression: 'surprised' | 'happy' | 'curious' | 'sleepy'; priority: number; cooldownMs: number; durationMs: number }

/** Compatibility view derived from the shared character reaction registry. */
export const toyReactions: Record<string, ToyReaction> = Object.fromEntries(
  characterReactionRegistry
    .filter(reaction => reaction.trigger === 'toy-contact' && reaction.target === 'footer')
    .map(reaction => [reaction.context!, {
      dialogue: reaction.text,
      expression: reaction.expression as ToyReaction['expression'],
      priority: reaction.priority,
      cooldownMs: reaction.cooldownMs,
      durationMs: reaction.durationMs,
    }]),
)
