import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Card, Input, Select } from '@/components/ui';
import { customerFormSchema, type CustomerFormValues } from '../schemas/customer.schema';
import { STATUS_OPTIONS } from '../utils/status';

export const EMPTY_CUSTOMER: CustomerFormValues = {
  fullName: '',
  email: '',
  phone: '',
  alternatePhone: '',
  address: '',
  city: 'Hyderabad',
  state: 'Telangana',
  pinCode: '',
  status: 'active',
};

interface CustomerFormProps {
  defaultValues?: CustomerFormValues;
  submitLabel: string;
  onSubmit: (values: CustomerFormValues) => Promise<void>;
  onCancel: () => void;
  /** Server-side errors (for example duplicate email) to show under a field. */
  serverFieldErrors?: Partial<Record<keyof CustomerFormValues, string>>;
}

export function CustomerForm({ defaultValues = EMPTY_CUSTOMER, submitLabel, onSubmit, onCancel, serverFieldErrors }: CustomerFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerFormSchema),
    defaultValues,
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Card className="p-6 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Full name" placeholder="e.g. Ravi Kumar" autoComplete="off" error={errors.fullName?.message} {...register('fullName')} />
          <Input label="Email" type="email" placeholder="ravi@example.com" error={errors.email?.message ?? serverFieldErrors?.email} {...register('email')} />
          <Input label="Phone number" inputMode="tel" placeholder="98765 43210" hint="10-digit Indian mobile number" error={errors.phone?.message} {...register('phone')} />
          <Input label="Alternate phone (optional)" inputMode="tel" placeholder="98765 43210" error={errors.alternatePhone?.message} {...register('alternatePhone')} />
          <div className="sm:col-span-2">
            <Input label="Address" placeholder="House no., street, locality" error={errors.address?.message} {...register('address')} />
          </div>
          <Input label="City" error={errors.city?.message} {...register('city')} />
          <Input label="State" error={errors.state?.message} {...register('state')} />
          <Input label="PIN code" inputMode="numeric" maxLength={6} placeholder="500034" error={errors.pinCode?.message} {...register('pinCode')} />
          <Select label="Account status" options={STATUS_OPTIONS} error={errors.status?.message} {...register('status')} />
        </div>
      </Card>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
