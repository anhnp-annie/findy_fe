'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import {
  Button,
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  Input,
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui';

import { useCreateProductMutation } from '../hooks';
import { createProductSchema } from '../schemas';
import { EProductStatus } from '../types';

import type { TCreateProductInput } from '../schemas';
import type { IProduct } from '../types';

const MIN_NAME_LENGTH = 2;

export const CreateProductForm = () => {
  const { t, i18n } = useTranslation(['product', 'common']);
  const router = useRouter();
  const { mutate, isPending, isError } = useCreateProductMutation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TCreateProductInput>({
    resolver: zodResolver(createProductSchema),
    defaultValues: { name: '', price: 0, status: EProductStatus.Draft },
  });

  const handleCreateProduct = (values: TCreateProductInput): void => {
    mutate(values, {
      onSuccess: (product: IProduct) => router.push(`/${i18n.language}/products/${product.id}`),
    });
  };

  const getErrorText = (message?: string): string =>
    message ? t(message, { ns: 'common', count: MIN_NAME_LENGTH }) : '';

  return (
    <form noValidate className="max-w-md" onSubmit={handleSubmit(handleCreateProduct)}>
      <FieldGroup>
        <Field data-invalid={Boolean(errors.name)}>
          <FieldLabel htmlFor="product-name">{t('form.name')}</FieldLabel>
          <Input aria-invalid={Boolean(errors.name)} id="product-name" {...register('name')} />
          {errors.name ? <FieldError>{getErrorText(errors.name.message)}</FieldError> : null}
        </Field>
        <Field data-invalid={Boolean(errors.price)}>
          <FieldLabel htmlFor="product-price">{t('form.price')}</FieldLabel>
          <Input
            aria-invalid={Boolean(errors.price)}
            id="product-price"
            step="0.01"
            type="number"
            {...register('price', { valueAsNumber: true })}
          />
          {errors.price ? <FieldError>{getErrorText(errors.price.message)}</FieldError> : null}
        </Field>
        <Field>
          <FieldLabel htmlFor="product-status">{t('form.status')}</FieldLabel>
          <NativeSelect id="product-status" {...register('status')}>
            {Object.values(EProductStatus).map((status) => (
              <NativeSelectOption key={status} value={status}>
                {t(`status.${status}`)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        {isError ? <FieldError>{t('form.error')}</FieldError> : null}
        <Button disabled={isPending} type="submit">
          {isPending ? t('form.submitting') : t('form.submit')}
        </Button>
      </FieldGroup>
    </form>
  );
};
