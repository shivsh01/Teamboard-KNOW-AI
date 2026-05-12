'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginFormData } from '@/schemas/auth.schema';
import { signupSchema, SignupFormData } from '@/schemas/auth.schema';
import { useLogin, useSignup } from '@/hooks/useAuth';
import FormInput from '@/components/ui/FormInput';
import Button from '@/components/ui/Button';
import AuthCard from './AuthCard';
import { getErrorMessage } from '@/lib/error';

type Mode = 'login' | 'signup';
type FormData = LoginFormData | SignupFormData;

const CONFIG = {
  login: {
    subtitle: 'Sign in to your account',
    buttonLabel: 'Sign in',
    passwordPlaceholder: '••••••••',
    passwordAutoComplete: 'current-password' as const,
    errorFallback: 'Login failed',
    footer: (
      <>
        No account?{' '}
        <Link href="/signup" className="text-accent hover:underline">
          Sign up
        </Link>
      </>
    ),
  },
  signup: {
    subtitle: 'Create your account',
    buttonLabel: 'Create account',
    passwordPlaceholder: 'Min 6 characters',
    passwordAutoComplete: 'new-password' as const,
    errorFallback: 'Signup failed',
    footer: (
      <>
        Already have an account?{' '}
        <Link href="/login" className="text-accent hover:underline">
          Sign in
        </Link>
      </>
    ),
  },
};

interface AuthFormProps {
  mode: Mode;
}

export default function AuthForm({ mode }: AuthFormProps) {
  const config = CONFIG[mode];
  const login = useLogin();
  const signup = useSignup();

  const schema = mode === 'login' ? loginSchema : signupSchema;
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    try {
      if (mode === 'login') {
        await login.mutateAsync(data as LoginFormData);
      } else {
        await signup.mutateAsync(data as SignupFormData);
      }
    } catch (err) {
      setError('root', { message: getErrorMessage(err, config.errorFallback) });
    }
  };

  return (
    <AuthCard subtitle={config.subtitle} footer={config.footer}>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <FormInput
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <FormInput
          label="Password"
          type="password"
          placeholder={config.passwordPlaceholder}
          autoComplete={config.passwordAutoComplete}
          error={errors.password?.message}
          {...register('password')}
        />
        {errors.root && (
          <p className="text-xs text-danger bg-danger/10 border border-danger/20 rounded px-3 py-2">
            {errors.root.message}
          </p>
        )}
        <Button type="submit" loading={isSubmitting} className="w-full mt-1">
          {config.buttonLabel}
        </Button>
      </form>
    </AuthCard>
  );
}
