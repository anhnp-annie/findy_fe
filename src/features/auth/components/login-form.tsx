'use client';

import { useState, useTransition } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Button, Field, FieldError, FieldGroup, FieldLabel, Input } from '@/components/ui';

import { login } from '../actions';
import { loginSchema, MIN_PASSWORD_LENGTH } from '../schemas';

import type { TLoginInput } from '../schemas';
import type { TAuthError } from '../types';

/** Reads ?next= via useSearchParams: render inside <Suspense>. */
export const LoginForm = () => {
  const { t, i18n } = useTranslation('common');
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [authError, setAuthError] = useState<TAuthError | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TLoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const handleLogin = (values: TLoginInput): void => {
    setAuthError(null);
    startTransition(async () => {
      const result = await login(values, i18n.language, searchParams.get('next'));
      if (result) setAuthError(result.error);
    });
  };

  const getErrorText = (message?: string): string =>
    message ? t(message, { count: MIN_PASSWORD_LENGTH }) : '';

  return (
    <form noValidate onSubmit={handleSubmit(handleLogin)}>
      <FieldGroup>
        <Field data-invalid={Boolean(errors.email)}>
          <FieldLabel htmlFor="login-email">{t('auth.email')}</FieldLabel>
          <Input
            aria-invalid={Boolean(errors.email)}
            autoComplete="email"
            id="login-email"
            type="email"
            {...register('email')}
          />
          {errors.email ? <FieldError>{getErrorText(errors.email.message)}</FieldError> : null}
        </Field>
        <Field data-invalid={Boolean(errors.password)}>
          <FieldLabel htmlFor="login-password">{t('auth.password')}</FieldLabel>
          <Input
            aria-invalid={Boolean(errors.password)}
            autoComplete="current-password"
            id="login-password"
            type="password"
            {...register('password')}
          />
          {errors.password ? (
            <FieldError>{getErrorText(errors.password.message)}</FieldError>
          ) : null}
        </Field>
        {authError ? <FieldError>{t(authError)}</FieldError> : null}
        <Button disabled={isPending} type="submit">
          {isPending ? t('auth.submitting') : t('auth.submit')}
        </Button>
      </FieldGroup>
    </form>
  );
};
