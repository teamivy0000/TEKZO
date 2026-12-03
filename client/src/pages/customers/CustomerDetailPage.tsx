import { useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, Mail, MapPin, Pencil, Phone, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Button, Card, EmptyState, Skeleton } from '@/components/ui';
import { useToast } from '@/contexts/ToastContext';
import { getErrorMessage } from '@/lib/apiClient';
import { CustomerStatusBadge } from '@/features/customers/components/CustomerStatusBadge';
import { useCustomer } from '@/features/customers/hooks/useCustomers';
import { customerService } from '@/features/customers/services/customerService';
import { formatDateTime, formatPhone, getInitials } from '@/utils/format';

function Detail({ icon, label, children }: { icon?: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      {icon && <div className="bg-sage-light text-primary mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">{icon}</div>}
      <div className="min-w-0">
        <p className="text-muted text-xs font-semibold tracking-wide uppercase">{label}</p>
        <div className="text-ink mt-0.5 text-sm font-medium break-words">{children}</div>
      </div>
    </div>
  );
}

export function CustomerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { customer, loading, error } = useCustomer(id);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const onDelete = async () => {
    if (!customer) return;
    setDeleting(true);
    try {
      await customerService.remove(customer.id);
      toast.success(`${customer.fullName} was deleted`);
      navigate('/customers', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div>
        <Skeleton className="mb-8 h-10 w-64" />
        <Card className="space-y-5 p-8">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </Card>
      </div>
    );
  }

  if (error || !customer) {
    return (
      <Card>
        <EmptyState
          icon={AlertCircle}
          title="Customer not available"
          description={error ?? 'This customer could not be found.'}
          action={<Button onClick={() => navigate('/customers')}>Back to customers</Button>}
        />
      </Card>
    );
  }

  return (
    <div>
      <PageHeader
        title={customer.fullName}
        description={`Customer ${customer.customerCode}`}
        actions={
          <>
            <Link to={`/customers/${customer.id}/edit`}>
              <Button variant="secondary" tabIndex={-1}>
                <Pencil className="h-4 w-4" /> Edit
              </Button>
            </Link>
            <Button variant="danger" onClick={() => setConfirmOpen(true)}>
              <Trash2 className="h-4 w-4" /> Delete
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="flex flex-col items-center p-8 text-center">
          <span className="bg-primary flex h-20 w-20 items-center justify-center rounded-full text-2xl font-extrabold text-white">
            {getInitials(customer.fullName)}
          </span>
          <h2 className="text-ink mt-4 text-lg font-bold">{customer.fullName}</h2>
          <p className="text-muted text-sm">{customer.customerCode}</p>
          <div className="mt-3">
            <CustomerStatusBadge status={customer.status} />
          </div>
        </Card>

        <Card className="grid gap-6 p-8 sm:grid-cols-2 lg:col-span-2">
          <Detail icon={<Mail className="h-4 w-4" />} label="Email">{customer.email}</Detail>
          <Detail icon={<Phone className="h-4 w-4" />} label="Phone">{formatPhone(customer.phone)}</Detail>
          <Detail icon={<Phone className="h-4 w-4" />} label="Alternate phone">
            {customer.alternatePhone ? formatPhone(customer.alternatePhone) : '—'}
          </Detail>
          <Detail icon={<MapPin className="h-4 w-4" />} label="Address">
            {customer.address}
            <br />
            {customer.city}, {customer.state} {customer.pinCode}
          </Detail>
          <Detail label="Created">{formatDateTime(customer.createdAt)}</Detail>
          <Detail label="Last updated">{formatDateTime(customer.updatedAt)}</Detail>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete customer?"
        message={
          <>
            This will permanently delete <strong className="text-ink">{customer.fullName}</strong>. This cannot be undone.
          </>
        }
        loading={deleting}
        onConfirm={() => void onDelete()}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
