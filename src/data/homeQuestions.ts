import type { CharacterExpression } from './characterReactions'
export type HomeQuestion = { question: string; answer: string; reactionId: string; expression: CharacterExpression }

export const homeQuestions: HomeQuestion[] = [
  { question: 'How soon can you start?', answer: 'immediately. my calendar is suspiciously available right now :)', reactionId: 'profile.hiring.availability', expression: 'happy' },
  { question: 'What kind of engineer are you?', answer: 'mostly backend, a little frontend, and quite curious about everything in between.', reactionId: 'profile.hiring.engineer', expression: 'curious' },
  { question: 'What are you best at?', answer: 'building APIs, debugging things and figuring out why something worked yesterday but not today.', reactionId: 'profile.hiring.strengths', expression: 'happy' },
  { question: 'Where are you based?', answer: 'bengaluru. currently accepting good engineering problems and good filter coffee.', reactionId: 'profile.hiring.location', expression: 'closed-eye-smile' },
  { question: 'What’s your background?', answer: 'an MCA, a software development apprenticeship, and plenty of hours spent figuring out why things break.', reactionId: 'profile.hiring.background', expression: 'curious' },
  { question: 'What are you learning now?', answer: "better system design, problem solving and how to write code future me won't complain about.", reactionId: 'profile.hiring.learning', expression: 'concerned' },
]
