import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Button, Card, EmptyState, Skeleton } from '@/components/ui';
import { useToast } from '@/contexts/ToastContext';
import { getErrorMessage } from '@/lib/apiClient';
import { CustomerForm } from '@/features/customers/components/CustomerForm';
import { useCustomer } from '@/features/customers/hooks/useCustomers';
import type { CustomerFormValues } from '@/features/customers/schemas/customer.schema';
import { customerService } from '@/features/customers/services/customerService';
import { toFieldErrors } from '@/features/customers/utils/serverErrors';

/** Handles both /customers/new and /customers/:id/edit. */
export function CustomerFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();
  const { customer, loading, error } = useCustomer(id);
  const [fieldErrors, setFieldErrors] = useState<ReturnType<typeof toFieldErrors>>();

  const onSubmit = async (values: CustomerFormValues) => {
    setFieldErrors(undefined);
    try {
      if (isEdit && id) {
        await customerService.update(id, values);
        toast.success('Customer updated');
        navigate(`/customers/${id}`);
      } else {
        const created = await customerService.create(values);
        toast.success('Customer created');
        navigate(`/customers/${created.id}`);
      }
    } catch (err) {
      const mapped = toFieldErrors(err);
      if (mapped) setFieldErrors(mapped);
      toast.error(getErrorMessage(err));
    }
  };

  const title = isEdit ? 'Edit customer' : 'Add customer';

  if (isEdit && loading) {
    return (
      <div>
        <PageHeader title={title} />
        <Card className="space-y-5 p-8">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-11 w-full" />
          ))}
        </Card>
      </div>
    );
  }

  if (isEdit && (error || !customer)) {
    return (
      <div>
        <PageHeader title={title} />
        <Card>
          <EmptyState
            icon={AlertCircle}
            title="Customer not available"
            description={error ?? 'This customer could not be found.'}
            action={<Button onClick={() => navigate('/customers')}>Back to customers</Button>}
          />
        </Card>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={title}
        description={isEdit ? 'Update this customer’s details.' : 'Enter the customer’s contact and address details.'}
      />
      <CustomerForm
        key={customer?.id ?? 'new'}
        defaultValues={
          customer
            ? {
                fullName: customer.fullName,
                email: customer.email,
                phone: customer.phone,
                alternatePhone: customer.alternatePhone ?? '',
                address: customer.address,
                city: customer.city,
                state: customer.state,
                pinCode: customer.pinCode,
                status: customer.status,
              }
            : undefined
        }
        submitLabel={isEdit ? 'Save changes' : 'Create customer'}
        onSubmit={onSubmit}
        onCancel={() => navigate(isEdit && id ? `/customers/${id}` : '/customers')}
        serverFieldErrors={fieldErrors}
      />
    </div>
  );
}
