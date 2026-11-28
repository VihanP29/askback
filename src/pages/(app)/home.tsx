import { useState, type FormEvent } from 'react'
import { useAuthProfileReady, useMutations, useQuery } from 'deepspace'
import { Button, Input, Label, Textarea } from '@/components/ui'
import { CONTEXT_LIMIT, QUESTION_LIMIT, questionsSchema, type Question } from '@/schemas/questions-schema'

export default function HomePage() {
  const { isSignedIn, user, userLoading } = useAuthProfileReady({ requireUser: true })

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8">
      <h1 className="text-3xl font-semibold tracking-tight">Questions</h1>
      {!isSignedIn ? (
        <p className="mt-4 text-muted-foreground">Sign in to save and view your questions.</p>
      ) : userLoading ? (
        <p role="status" className="mt-4 text-muted-foreground">Loading your profile…</p>
      ) : user ? (
        <QuestionList key={user.id} canCreate={user.role === 'member' || user.role === 'admin'} />
      ) : (
        <p role="alert" className="mt-4 text-destructive">Could not load your profile. Refresh to try again.</p>
      )}
    </div>
  )
}

function QuestionList({ canCreate }: { canCreate: boolean }) {
  const { records, status, error } = useQuery<Question>(questionsSchema.name, {
    orderBy: 'createdAt',
    orderDir: 'desc',
  })

  return (
    <>
      {canCreate && <QuestionForm />}
      <section className="mt-8" aria-labelledby="saved-questions">
        <h2 id="saved-questions" className="text-lg font-semibold">Saved questions</h2>
        {status === 'loading' && <p role="status" className="mt-3 text-muted-foreground">Loading questions…</p>}
        {status === 'error' && (
          <p role="alert" className="mt-3 text-destructive">{error || 'Could not load questions.'}</p>
        )}
        {status === 'ready' && records.length === 0 && (
          <p className="mt-3 text-muted-foreground">No questions yet.</p>
        )}
        {records.length > 0 && (
          <ul className="mt-3 divide-y divide-border rounded-lg border border-border">
            {records.map(({ recordId, data }) => (
              <li key={recordId} className="p-5">
                <h3 className="break-words font-medium">{data.prompt}</h3>
                {data.context && (
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm text-muted-foreground">
                    {data.context}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}

function QuestionForm() {
  const { createConfirmed } = useMutations<Question>(questionsSchema.name)
  const [prompt, setPrompt] = useState('')
  const [context, setContext] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function saveQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedPrompt = prompt.trim()
    if (!trimmedPrompt || saving) return

    setSaving(true)
    setError('')
    try {
      await createConfirmed({ prompt: trimmedPrompt, context: context.trim() })
      setPrompt('')
      setContext('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save the question. Try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={saveQuestion} className="mt-6 rounded-lg border border-border bg-card p-5">
      <fieldset disabled={saving} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="question-prompt">Question</Label>
          <Input
            id="question-prompt"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            maxLength={QUESTION_LIMIT}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="question-context">Context (optional)</Label>
          <Textarea
            id="question-context"
            value={context}
            onChange={(event) => setContext(event.target.value)}
            maxLength={CONTEXT_LIMIT}
            rows={3}
          />
        </div>
        <Button type="submit" loading={saving} disabled={!prompt.trim()}>
          {saving ? 'Saving…' : 'Save question'}
        </Button>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      </fieldset>
    </form>
  )
}
