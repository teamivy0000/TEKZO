import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input } from '@/components/ui';
import { authService } from '@/services/authService';
import { AuthShell, FormAlert } from './AuthShell';
import { describeAuthError } from './firebaseErrors';

const schema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});
type Values = z.infer<typeof schema>;

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard';
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: Values) => {
    setError(null);
    try {
      await authService.signIn(values.email, values.password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(describeAuthError(err));
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to manage your business.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <FormAlert message={error} />
        <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <Input label="Password" type="password" autoComplete="current-password" error={errors.password?.message} {...register('password')} />
        <div className="text-right">
          <Link to="/forgot-password" className="text-primary text-sm font-semibold hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Sign in
        </Button>
      </form>
      <p className="text-muted mt-8 text-center text-sm">
        New to TEKZO?{' '}
        <Link to="/register" className="text-primary font-semibold hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
