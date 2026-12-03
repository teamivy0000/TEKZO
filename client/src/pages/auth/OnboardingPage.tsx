import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { getErrorMessage } from '@/lib/apiClient';
import { AuthShell, FormAlert } from './AuthShell';

const schema = z.object({
  displayName: z.string().trim().min(2, 'Enter your full name').max(80),
  businessName: z.string().trim().min(2, 'Enter your business name').max(100),
  city: z.string().trim().min(2, 'City is required').max(60),
  state: z.string().trim().min(2, 'State is required').max(60),
});
type Values = z.infer<typeof schema>;

export function OnboardingPage() {
  const { firebaseUser, completeOnboarding, signOut } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { displayName: firebaseUser?.displayName ?? '', businessName: '', city: 'Hyderabad', state: 'Telangana' },
  });

  const onSubmit = async (values: Values) => {
    setError(null);
    try {
      await completeOnboarding(values);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <AuthShell title="Set up your business" subtitle="One last step. You’ll become the admin of your new TEKZO workspace.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <FormAlert message={error} />
        <Input label="Your name" error={errors.displayName?.message} {...register('displayName')} />
        <Input label="Business name" placeholder="e.g. Sri Sai Appliance Care" error={errors.businessName?.message} {...register('businessName')} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="City" error={errors.city?.message} {...register('city')} />
          <Input label="State" error={errors.state?.message} {...register('state')} />
        </div>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Create workspace
        </Button>
      </form>
      <p className="text-muted mt-8 text-center text-sm">
        Signed in as {firebaseUser?.email}.{' '}
        <button onClick={() => void signOut()} className="text-primary font-semibold hover:underline">
          Use a different account
        </button>
      </p>
    </AuthShell>
  );
}
