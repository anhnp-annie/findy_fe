'use client';

import { useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import {
  Button,
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  Input,
} from '@/components/ui';

import { loginSchema, MIN_PASSWORD_LENGTH } from '../schemas';

import type { TLoginInput } from '../schemas';

export const LoginForm = () => {
  const { t } = useTranslation('common');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TLoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const handleLogin = (): void => setIsSubmitted(true);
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
        <Button type="submit">{t('auth.submit')}</Button>
        {isSubmitted ? (
          <FieldDescription role="status">{t('auth.demoNotice')}</FieldDescription>
        ) : null}
      </FieldGroup>
    </form>
  );
};
