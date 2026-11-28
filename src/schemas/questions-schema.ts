import type { CollectionSchema } from 'deepspace/schema'

export type Question = {
  prompt: string
  context: string
}

export const QUESTION_LIMIT = 240
export const CONTEXT_LIMIT = 2000

export const questionsSchema: CollectionSchema = {
  name: 'questions',
  columns: [
    { name: 'prompt', storage: 'text', interpretation: 'plain', required: true, maxLength: QUESTION_LIMIT },
    { name: 'context', storage: 'text', interpretation: 'plain', default: '', maxLength: CONTEXT_LIMIT },
  ],
  permissions: {
    viewer: { read: 'own', create: false, update: false, delete: false },
    member: { read: 'own', create: true, update: false, delete: false },
    admin: { read: true, create: true, update: false, delete: false },
  },
}
