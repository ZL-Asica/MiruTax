import { LoaderCircle } from 'lucide-react'
import { useState } from 'react'

import {
  getTurnstileMessage,
  turnstileMode,
} from '@/features/auth/lib/turnstile'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/ui/card'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs'

import {
  useSignInForm,
  useSignUpForm,
} from '../hooks/use-auth-form'
import {
  authEmailSchema,
  authNameSchema,
  authPasswordSchema,
} from '../schemas/auth-form'
import { AuthTurnstile } from './AuthTurnstile'

interface AuthFormCardProps {
  redirectTo: string
}

type SignInFormApi = ReturnType<typeof useSignInForm>['form']
type SignUpFormApi = ReturnType<typeof useSignUpForm>['form']

const authInputClassName
  = 'border-white/16 bg-slate-900/90 text-slate-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] placeholder:text-slate-400 focus-visible:border-sky-300/55 focus-visible:bg-slate-900'
const authFieldDescriptionClassName = 'text-slate-300'
const authTabsTriggerClassName
  = 'text-slate-300 hover:text-slate-50 data-[state=active]:border-white/10 data-[state=active]:bg-white data-[state=active]:text-slate-950'

export function AuthFormCard({ redirectTo }: AuthFormCardProps) {
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in')
  const signIn = useSignInForm({ redirectTo })
  const signUp = useSignUpForm({ redirectTo, turnstileMode })

  return (
    <Card className="overflow-hidden border-white/10 bg-[linear-gradient(180deg,rgba(15,23,42,0.98),rgba(2,6,23,0.97))] text-slate-50 shadow-2xl shadow-slate-950/20 motion-safe:animate-[page-enter_600ms_ease-out]">
      <CardHeader className="gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Badge className="rounded-full" variant="secondary">
            Secure workspace access
          </Badge>
          <Badge
            className="rounded-full border-white/15 bg-white/5 text-slate-200"
            variant="outline"
          >
            Better Auth
          </Badge>
        </div>
        <div className="flex flex-col gap-1">
          <CardTitle className="text-2xl text-white">
            Sign in or create your first tax workspace
          </CardTitle>
          <CardDescription className="text-slate-200">
            Keep yearly tax tracking private, structured, and ready for later filing.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        <Tabs
          className="gap-6"
          onValueChange={value => setMode(value as 'sign-in' | 'sign-up')}
          value={mode}
        >
          <TabsList className="w-full rounded-full border border-white/10 bg-white/[0.07] p-1">
            <TabsTrigger className={authTabsTriggerClassName} value="sign-in">
              Sign in
            </TabsTrigger>
            <TabsTrigger className={authTabsTriggerClassName} value="sign-up">
              Create account
            </TabsTrigger>
          </TabsList>

          <TabsContent value="sign-in">
            <SignInPanel
              form={signIn.form}
              submissionError={signIn.submissionError}
            />
          </TabsContent>

          <TabsContent value="sign-up">
            <SignUpPanel
              form={signUp.form}
              submissionError={signUp.submissionError}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

function SignInPanel({
  form,
  submissionError,
}: {
  form: SignInFormApi
  submissionError: string | null
}) {
  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault()
        event.stopPropagation()
        void form.handleSubmit()
      }}
    >
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold text-white">Welcome back</h2>
        <p className="text-sm leading-6 text-slate-200">
          Resume your yearly tax ledger and refund tracking.
        </p>
      </div>

      <FieldGroup>
        <form.Field
          name="email"
          validators={{ onBlur: authEmailSchema }}
        >
          {field => (
            <Field
              data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
            >
              <FieldLabel className="text-slate-100" htmlFor="sign-in-email">Email</FieldLabel>
              <Input
                aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                autoComplete="email"
                className={authInputClassName}
                id="sign-in-email"
                onBlur={field.handleBlur}
                onChange={event => field.handleChange(event.target.value)}
                placeholder="name@example.com"
                value={field.state.value}
              />
              <FieldDescription className={authFieldDescriptionClassName}>
                Use the email attached to your MiruTax account.
              </FieldDescription>
              <FieldError errors={field.state.meta.errors} />
            </Field>
          )}
        </form.Field>

        <form.Field
          name="password"
          validators={{ onBlur: authPasswordSchema }}
        >
          {field => (
            <Field
              data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
            >
              <FieldLabel className="text-slate-100" htmlFor="sign-in-password">Password</FieldLabel>
              <Input
                aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                autoComplete="current-password"
                className={authInputClassName}
                id="sign-in-password"
                onBlur={field.handleBlur}
                onChange={event => field.handleChange(event.target.value)}
                placeholder="At least 8 characters"
                type="password"
                value={field.state.value}
              />
              <FieldError errors={field.state.meta.errors} />
            </Field>
          )}
        </form.Field>
      </FieldGroup>

      {submissionError !== null
        ? (
            <Alert variant="destructive">
              <AlertTitle>Sign-in failed</AlertTitle>
              <AlertDescription>{submissionError}</AlertDescription>
            </Alert>
          )
        : null}

      <SubmitButton form={form} idleLabel="Sign in" />
    </form>
  )
}

function SignUpPanel({
  form,
  submissionError,
}: {
  form: SignUpFormApi
  submissionError: string | null
}) {
  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault()
        event.stopPropagation()
        void form.handleSubmit()
      }}
    >
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold text-white">Create your account</h2>
        <p className="text-sm leading-6 text-slate-200">
          Start with one tax-year workspace, then layer income, withholding,
          credits, and residency changes over time.
        </p>
      </div>

      <FieldGroup>
        <form.Field
          name="name"
          validators={{
            onBlur: ({ value }) => {
              const result = authNameSchema.safeParse(value)
              return result.success
                ? undefined
                : result.error.issues[0]?.message
            },
          }}
        >
          {field => (
            <Field
              data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
            >
              <FieldLabel className="text-slate-100" htmlFor="sign-up-name">Name</FieldLabel>
              <Input
                aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                autoComplete="name"
                className={authInputClassName}
                id="sign-up-name"
                onBlur={field.handleBlur}
                onChange={event => field.handleChange(event.target.value)}
                placeholder="Ada Lovelace"
                value={field.state.value}
              />
              <FieldError errors={field.state.meta.errors} />
            </Field>
          )}
        </form.Field>

        <form.Field
          name="email"
          validators={{ onBlur: authEmailSchema }}
        >
          {field => (
            <Field
              data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
            >
              <FieldLabel className="text-slate-100" htmlFor="sign-up-email">Email</FieldLabel>
              <Input
                aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                autoComplete="email"
                className={authInputClassName}
                id="sign-up-email"
                onBlur={field.handleBlur}
                onChange={event => field.handleChange(event.target.value)}
                placeholder="name@example.com"
                value={field.state.value}
              />
              <FieldError errors={field.state.meta.errors} />
            </Field>
          )}
        </form.Field>

        <form.Field
          name="password"
          validators={{ onBlur: authPasswordSchema }}
        >
          {field => (
            <Field
              data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
            >
              <FieldLabel className="text-slate-100" htmlFor="sign-up-password">Password</FieldLabel>
              <Input
                aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                autoComplete="new-password"
                className={authInputClassName}
                id="sign-up-password"
                onBlur={field.handleBlur}
                onChange={event => field.handleChange(event.target.value)}
                placeholder="Use at least 8 characters"
                type="password"
                value={field.state.value}
              />
              <FieldDescription className={authFieldDescriptionClassName}>
                Your account protects the tax history you log across years.
              </FieldDescription>
              <FieldError errors={field.state.meta.errors} />
            </Field>
          )}
        </form.Field>

        <form.Field
          name="turnstileToken"
          validators={{
            onChange: ({ value }) => {
              if (turnstileMode !== 'enabled') {
                return undefined
              }

              return value.length > 0
                ? undefined
                : 'Complete the Turnstile check to continue.'
            },
          }}
        >
          {field => (
            <Field
              data-invalid={
                turnstileMode === 'enabled'
                && field.state.meta.isTouched
                && !field.state.meta.isValid
              }
            >
              <FieldLabel className="text-slate-100">Bot protection</FieldLabel>
              <AuthTurnstile
                mode={turnstileMode}
                onTokenChange={field.handleChange}
              />
              <FieldDescription className={authFieldDescriptionClassName}>
                {getTurnstileMessage(
                  turnstileMode,
                  field.state.value.length > 0,
                )}
              </FieldDescription>
              <FieldError errors={field.state.meta.errors} />
            </Field>
          )}
        </form.Field>
      </FieldGroup>

      {submissionError !== null
        ? (
            <Alert variant="destructive">
              <AlertTitle>Account creation failed</AlertTitle>
              <AlertDescription>{submissionError}</AlertDescription>
            </Alert>
          )
        : null}

      <SubmitButton
        disabled={turnstileMode === 'unavailable'}
        form={form}
        idleLabel="Create account"
      />
    </form>
  )
}

function SubmitButton({
  disabled = false,
  form,
  idleLabel,
}: {
  disabled?: boolean
  form: SignInFormApi | SignUpFormApi
  idleLabel: string
}) {
  return (
    <form.Subscribe
      selector={state => ({
        canSubmit: state.canSubmit,
        isSubmitting: state.isSubmitting,
      })}
    >
      {state => (
        <Button
          className="w-full rounded-full"
          disabled={disabled || state.isSubmitting || !state.canSubmit}
          size="lg"
          type="submit"
        >
          {state.isSubmitting
            ? (
                <>
                  <LoaderCircle className="animate-spin" data-icon="inline-start" />
                  Working...
                </>
              )
            : idleLabel}
        </Button>
      )}
    </form.Subscribe>
  )
}
