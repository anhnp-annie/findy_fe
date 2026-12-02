'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { login, logout } from './api';
import { getSafeRedirectPath, LOGIN_PATH } from './config';

/** After the cookies change, refresh Server Components (header, guards) and drop cached data. */
export const useLoginMutation = (redirectTo: string) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: login,
    onSuccess: () => {
      queryClient.clear();
      router.replace(getSafeRedirectPath(redirectTo, '/'));
      router.refresh();
    },
  });
};

export const useLogoutMutation = (locale: string) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logout,
    onSettled: () => {
      queryClient.clear();
      router.replace(`/${locale}${LOGIN_PATH}`);
      router.refresh();
    },
  });
};
