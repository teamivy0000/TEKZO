import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MailCheck } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { authService } from '@/services/authService';
import { AuthShell, FormAlert } from './AuthShell';
import { describeAuthError } from './firebaseErrors';

const schema = z.object({ email: z.string().trim().email('Enter a valid email address') });
type Values = z.infer<typeof schema>;

export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const onSubmit = async ({ email }: Values) => {
    setError(null);
    try {
      await authService.sendPasswordReset(email);
      setSent(true);
    } catch (err) {
      setError(describeAuthError(err));
    }
  };

  return (
    <AuthShell title="Reset your password" subtitle="We’ll email you a link to choose a new one.">
      {sent ? (
        <div className="bg-sage-light text-primary flex items-start gap-3 rounded-2xl p-5 text-sm font-medium">
          <MailCheck className="mt-0.5 h-5 w-5 shrink-0" />
          If an account exists for that email, a reset link is on its way. Check your inbox (and spam folder).
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <FormAlert message={error} />
          <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
          <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
            Send reset link
          </Button>
        </form>
      )}
      <p className="text-muted mt-8 text-center text-sm">
        <Link to="/login" className="text-primary font-semibold hover:underline">
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}
