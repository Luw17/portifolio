import { useState, type FormEvent } from 'react'
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react'
import { useLanguage } from '@/lib/i18n'
import { profile } from '@/lib/portfolio-data'
import { Button } from './ui/button'

type FormStatus = 'idle' | 'submitting' | 'success' | 'error'

type FieldErrors = {
  name?: string
  email?: string
  message?: string
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const UTM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
] as const

function extractUtmParams(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  const params = new URLSearchParams(window.location.search)
  const utms: Record<string, string> = {}
  for (const key of UTM_KEYS) {
    const value = params.get(key)?.trim()
    if (value) {
      utms[key] = value
    }
  }
  return utms
}

const inputBaseClass =
  'w-full rounded-md border border-border bg-background/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 transition-colors outline-none focus:border-primary focus:ring-2 focus:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:focus:ring-destructive/30'

export function ContactForm() {
  const { lang, t, ui } = useLanguage()
  const f = ui.contact.form

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [gotcha, setGotcha] = useState('')

  const [status, setStatus] = useState<FormStatus>('idle')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [serverError, setServerError] = useState('')

  function validate(): FieldErrors {
    const errors: FieldErrors = {}
    if (!name.trim()) {
      errors.name = t(f.errors.nameRequired)
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = t(f.errors.emailInvalid)
    }
    if (!message.trim()) {
      errors.message = t(f.errors.messageRequired)
    }
    return errors
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'submitting') return

    const errors = validate()
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setFieldErrors({})
    setServerError('')
    setStatus('submitting')

    const payload: Record<string, string> = {
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
      _gotcha: gotcha,
      lang,
      ...extractUtmParams(),
    }

    if (subject.trim()) {
      payload.subject = subject.trim()
    }

    try {
      const response = await fetch(profile.leadsEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        if (response.status === 429) {
          setServerError(t(f.errors.rateLimit))
        } else if (response.status === 403) {
          setServerError(t(f.errors.forbidden))
        } else {
          const data = await response.json().catch(() => null)
          const apiMessage =
            data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
              ? data.error
              : ''
          setServerError(apiMessage || t(f.errors.generic))
        }
        setStatus('error')
        return
      }

      setStatus('success')
      setName('')
      setEmail('')
      setSubject('')
      setMessage('')
      setGotcha('')
    } catch {
      setServerError(t(f.errors.generic))
      setStatus('error')
    }
  }

  function handleReset() {
    setStatus('idle')
    setServerError('')
    setFieldErrors({})
  }

  const isSubmitting = status === 'submitting'

  return (
    <div className="rounded-lg border border-border bg-card/40 p-5 md:p-6">
      <div className="mb-5 flex items-center gap-2 border-b border-border pb-3 text-xs text-muted-foreground">
        <span className="h-2.5 w-2.5 rounded-full bg-destructive/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-primary/40" />
        <span className="h-2.5 w-2.5 rounded-full bg-primary/70" />
        <span className="ml-1.5">./send-message.sh</span>
      </div>

      {status === 'success' ? (
        <div role="status" className="flex flex-col items-start gap-4 py-6">
          <div className="flex items-center gap-2.5 text-primary">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <h3 className="text-base font-semibold">{t(f.successTitle)}</h3>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">{t(f.successBody)}</p>
          <Button type="button" variant="outline" size="lg" onClick={handleReset} className="mt-1 cursor-pointer">
            {t(f.sendAnother)}
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="relative space-y-4">
          {/* Honeypot anti-spam field */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
          >
            <label htmlFor="contact-gotcha">Leave this field empty</label>
            <input
              id="contact-gotcha"
              name="_gotcha"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={gotcha}
              onChange={(e) => setGotcha(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="contact-name" className="block text-xs text-muted-foreground">
                <span className="text-primary">$</span> {t(f.nameLabel)}
                <span className="ml-0.5 text-primary">*</span>
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                autoComplete="name"
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.name)}
                placeholder={t(f.namePlaceholder)}
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }))
                }}
                className={inputBaseClass}
              />
              {fieldErrors.name && (
                <p className="text-xs text-destructive">{fieldErrors.name}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-email" className="block text-xs text-muted-foreground">
                <span className="text-primary">$</span> {t(f.emailLabel)}
                <span className="ml-0.5 text-primary">*</span>
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.email)}
                placeholder={t(f.emailPlaceholder)}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }))
                }}
                className={inputBaseClass}
              />
              {fieldErrors.email && (
                <p className="text-xs text-destructive">{fieldErrors.email}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-subject" className="block text-xs text-muted-foreground">
              <span className="text-primary">$</span> {t(f.subjectLabel)}{' '}
              <span className="text-muted-foreground/60">({t(f.subjectOptional)})</span>
            </label>
            <input
              id="contact-subject"
              name="subject"
              type="text"
              disabled={isSubmitting}
              placeholder={t(f.subjectPlaceholder)}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className={inputBaseClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-message" className="block text-xs text-muted-foreground">
              <span className="text-primary">$</span> {t(f.messageLabel)}
              <span className="ml-0.5 text-primary">*</span>
            </label>
            <textarea
              id="contact-message"
              name="message"
              rows={4}
              required
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.message)}
              placeholder={t(f.messagePlaceholder)}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value)
                if (fieldErrors.message) setFieldErrors((prev) => ({ ...prev, message: undefined }))
              }}
              className={`${inputBaseClass} resize-y`}
            />
            {fieldErrors.message && (
              <p className="text-xs text-destructive">{fieldErrors.message}</p>
            )}
          </div>

          {status === 'error' && serverError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-md border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <div className="pt-1">
            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="w-full cursor-pointer sm:w-auto px-5"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t(f.submitting)}
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  {t(f.submit)}
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
