import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, Plus, Search, SearchX, Users } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Button, Card, EmptyState, Input, Pagination, Select, Skeleton } from '@/components/ui';
import { useToast } from '@/contexts/ToastContext';
import { useDebounce } from '@/hooks/useDebounce';
import { getErrorMessage } from '@/lib/apiClient';
import { CustomerTable } from '@/features/customers/components/CustomerTable';
import { useCustomersList } from '@/features/customers/hooks/useCustomers';
import { customerService } from '@/features/customers/services/customerService';
import { STATUS_OPTIONS } from '@/features/customers/utils/status';
import {
  CUSTOMER_STATUSES,
  type Customer,
  type CustomerListParams,
  type CustomerSortField,
  type CustomerStatus,
} from '@/features/customers/types';

const PAGE_SIZE = 10;
const SORT_FIELDS: CustomerSortField[] = ['fullName', 'createdAt', 'city', 'status'];

export function CustomersListPage() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlSearch = searchParams.get('search') ?? '';
  const status = searchParams.get('status');
  const city = searchParams.get('city') ?? '';
  const sortByParam = searchParams.get('sortBy');
  const sortBy: CustomerSortField = SORT_FIELDS.includes(sortByParam as CustomerSortField)
    ? (sortByParam as CustomerSortField)
    : 'createdAt';
  const sortOrder = searchParams.get('sortOrder') === 'asc' ? 'asc' : 'desc';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [cityInput, setCityInput] = useState(city);
  const debouncedSearch = useDebounce(searchInput);
  const debouncedCity = useDebounce(cityInput);

  const updateParams = (changes: Record<string, string | null>, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (resetPage) next.delete('page');
    setSearchParams(next, { replace: true });
  };

  // Keep local inputs in sync when the URL changes from outside (e.g. the navbar search).
  useEffect(() => setSearchInput(urlSearch), [urlSearch]);

  // Push debounced input into the URL.
  useEffect(() => {
    if (debouncedSearch !== urlSearch) updateParams({ search: debouncedSearch.trim() || null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);
  useEffect(() => {
    if (debouncedCity !== city) updateParams({ city: debouncedCity.trim() || null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedCity]);

  const params = useMemo<CustomerListParams>(
    () => ({
      page,
      pageSize: PAGE_SIZE,
      search: urlSearch || undefined,
      status: CUSTOMER_STATUSES.includes(status as CustomerStatus) ? (status as CustomerStatus) : undefined,
      city: city || undefined,
      sortBy,
      sortOrder,
    }),
    [page, urlSearch, status, city, sortBy, sortOrder],
  );

  const { items, meta, loading, error, reload } = useCustomersList(params);

  const [toDelete, setToDelete] = useState<Customer | null>(null);
  const [deleting, setDeleting] = useState(false);

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await customerService.remove(toDelete.id);
      toast.success(`${toDelete.fullName} was deleted`);
      setToDelete(null);
      // If we removed the last row of a page, step back one page.
      if (items.length === 1 && page > 1) updateParams({ page: String(page - 1) }, false);
      else await reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const onSort = (field: CustomerSortField) => {
    if (field === sortBy) updateParams({ sortOrder: sortOrder === 'asc' ? 'desc' : 'asc' });
    else updateParams({ sortBy: field, sortOrder: 'asc' });
  };

  const hasFilters = Boolean(urlSearch || status || city);
  const firstLoad = loading && !meta;

  return (
    <div>
      <PageHeader
        title="Customers"
        description="Create, search and manage everyone you serve."
        actions={
          <Link to="/customers/new">
            <Button tabIndex={-1}>
              <Plus className="h-4 w-4" /> Add customer
            </Button>
          </Link>
        }
      />

      <Card>
        <div className="border-line grid gap-4 border-b p-5 sm:grid-cols-2 lg:grid-cols-[1fr_12rem_12rem_auto]">
          <div className="relative">
            <Search className="text-muted pointer-events-none absolute top-[2.35rem] left-3.5 h-4 w-4" />
            <Input
              label="Search"
              className="pl-10"
              placeholder="Name, email, phone, code or PIN"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <Select
            label="Status"
            placeholder="All statuses"
            options={STATUS_OPTIONS}
            value={status ?? ''}
            onChange={(e) => updateParams({ status: e.target.value || null })}
          />
          <Input label="City" placeholder="Any city" value={cityInput} onChange={(e) => setCityInput(e.target.value)} />
          {hasFilters && (
            <div className="flex items-end">
              <Button
                variant="ghost"
                onClick={() => {
                  setSearchInput('');
                  setCityInput('');
                  setSearchParams({}, { replace: true });
                }}
              >
                Clear filters
              </Button>
            </div>
          )}
        </div>

        {firstLoad ? (
          <div className="space-y-4 p-6" aria-busy="true" aria-label="Loading customers">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : error ? (
          <EmptyState
            icon={AlertCircle}
            title="Could not load customers"
            description={error}
            action={<Button onClick={() => void reload()}>Try again</Button>}
          />
        ) : items.length === 0 ? (
          hasFilters ? (
            <EmptyState icon={SearchX} title="No customers match your filters" description="Try a different search or clear the filters." />
          ) : (
            <EmptyState
              icon={Users}
              title="No customers yet"
              description="Add your first customer to start building your records."
              action={
                <Link to="/customers/new">
                  <Button tabIndex={-1}>
                    <Plus className="h-4 w-4" /> Add customer
                  </Button>
                </Link>
              }
            />
          )
        ) : (
          <div className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
            <CustomerTable customers={items} sortBy={sortBy} sortOrder={sortOrder} onSort={onSort} onDelete={setToDelete} />
            {meta && (
              <Pagination
                page={meta.page}
                totalPages={meta.totalPages}
                total={meta.total}
                pageSize={meta.pageSize}
                onPageChange={(p) => updateParams({ page: String(p) }, false)}
              />
            )}
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete customer?"
        message={
          <>
            This will permanently delete <strong className="text-ink">{toDelete?.fullName}</strong>. This cannot be undone.
          </>
        }
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
